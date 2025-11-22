const fs = require('fs');

const createPlace = async (req, res, next) => {
  try {
    // ...validation ...
    const imagePath = req.file ? req.file.path.replace(/\\/g, '/') : null;

    const createdPlace = new Place({
      title: req.body.title,
      description: req.body.description,
      image: imagePath,
      address: req.body.address,
      location: locationObj,
      creator: req.userData.userId
    });

    await createdPlace.save();
    res.status(201).json({ place: createdPlace });
  } catch (err) {
    if (req.file) {
      fs.unlink(req.file.path, (unlinkErr) => {
        console.error('Rollback file delete error:', unlinkErr);
      });
    }
    return next(err);
  }
};

const deletePlace = async (req, res, next) => {
  try {
    const placeId = req.params.pid;
    const place = await Place.findById(placeId);
    if (!place) {
      return next(new HttpError('Could not find place for this id.', 404));
    }
    const imagePath = place.image;

    // remove DB doc (and other DB ops)
    await place.remove();

    // delete file from disk after DB ops succeed
    if (imagePath) {
      fs.unlink(imagePath, err => {
        if (err) console.error('Failed to delete file:', err);
      });
    }
    res.status(200).json({ message: 'Deleted place.' });
  } catch (err) {
    return next(err);
  }
};
