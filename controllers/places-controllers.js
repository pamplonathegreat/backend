const fs = require('fs');
const HttpError = require('../models/http-error');
const Place = require('../models/place');
const User = require('../models/user');
const mongoose = require('mongoose');
const getCoordsForAddress = require('../util/location');

const createPlace = async (req, res, next) => {
  const { title, description, address } = req.body;

  let coordinates;
  try {
    coordinates = await getCoordsForAddress(address);
  } catch (err) {
    return next(err);
  }

  const imagePath = req.file ? req.file.path.replace(/\\/g, '/') : null;

  const createdPlace = new Place({
    title,
    description,
    address,
    location: coordinates,
    image: imagePath,
    creator: req.userData.userId
  });

  let user;
  try {
    user = await User.findById(req.userData.userId);
  } catch (err) {
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }
    return next(new HttpError('Creating place failed, please try again later.', 500));
  }

  if (!user) {
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }
    return next(new HttpError('Could not find user for provided id.', 404));
  }

  try {
    const sess = await mongoose.startSession();
    sess.startTransaction();
    await createdPlace.save({ session: sess });
    user.places.push(createdPlace);
    await user.save({ session: sess });
    await sess.commitTransaction();
  } catch (err) {
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }
    return next(new HttpError('Creating place failed, please try again later.', 500));
  }

  res.status(201).json({ place: createdPlace });
};

const deletePlace = async (req, res, next) => {
  const placeId = req.params.pid;

  let place;
  try {
    place = await Place.findById(placeId).populate('creator');
  } catch (err) {
    return next(new HttpError('Could not delete place, please try again later.', 500));
  }

  if (!place) {
    return next(new HttpError('Could not find place for this id.', 404));
  }

  if (place.creator.id !== req.userData.userId) {
    return next(new HttpError('Not allowed to delete this place.', 401));
  }

  const imagePath = place.image;

  try {
    const sess = await mongoose.startSession();
    sess.startTransaction();
    await place.remove({ session: sess });
    place.creator.places.pull(place);
    await place.creator.save({ session: sess });
    await sess.commitTransaction();
  } catch (err) {
    return next(new HttpError('Could not delete place, please try again later.', 500));
  }

  if (imagePath) {
    fs.unlink(imagePath, err => {});
  }

  res.status(200).json({ message: 'Deleted place.' });
};

exports.createPlace = createPlace;
exports.deletePlace = deletePlace;
