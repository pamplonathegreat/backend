const signup = async (req, res, next) => {
  try {
    // ...validate inputs etc.

    const imagePath = req.file ? req.file.path.replace(/\\/g, '/') : null;

    const createdUser = new User({
      name: req.body.name,
      email: req.body.email,
      password: hashedPassword,
      image: imagePath,
      places: []
    });

    await createdUser.save();
    res.status(201).json({ user: createdUser.toObject({ getters: true }) });
  } catch (err) {
    return next(err);
  }
};
