import * as userRepository from '../repositories/user.repository.js';
import { setFlash } from '../middlewares/flash.js';
import HttpError from '../utils/http-error.js';

async function showProfile(req, res, next) {
  try {
    const profileUser = await userRepository.findById(req.params.id);

    if (!profileUser) {
      throw new HttpError(404, 'El usuario no existe.');
    }

    return res.render('profile', {
      title: 'Perfil',
      profileUser,
      values: {
        firstName: profileUser.firstName,
        lastName: profileUser.lastName,
        email: profileUser.email,
        phone: profileUser.phone,
        age: profileUser.age
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    const profileUser = await userRepository.findById(req.params.id);

    if (!profileUser) {
      throw new HttpError(404, 'El usuario no existe.');
    }

    await userRepository.updateById(req.params.id, {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      email: req.body.email,
      phone: req.body.phone,
      age: Number(req.body.age)
    });

    setFlash(res, 'success', 'Perfil actualizado correctamente.');
    return res.redirect(`/perfil/${req.params.id}`);
  } catch (error) {
    return next(error);
  }
}

export {
  showProfile,
  updateProfile
};
