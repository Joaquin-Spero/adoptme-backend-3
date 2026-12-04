import { usersService } from '../services/index.js';
import { isValidObjectId } from '../utils/validators.js';

const toPublicUser = (user) => {
  if (!user) return null;
  const plainUser = typeof user.toObject === 'function' ? user.toObject() : user;
  const { password, ...publicUser } = plainUser;
  return publicUser;
};

export class UsersController {
  getAllUsers = async (req, res, next) => {
    try {
      const users = await usersService.getAll();
      res.send({ status: 'success', payload: users.map(toPublicUser) });
    } catch (error) {
      next(error);
    }
  };

  getUser = async (req, res, next) => {
    try {
      const { uid } = req.params;

      if (!isValidObjectId(uid)) {
        return res.status(400).send({ status: 'error', error: 'Invalid user id' });
      }

      const user = await usersService.getUserById(uid);
      if (!user) {
        return res.status(404).send({ status: 'error', error: 'User not found' });
      }

      return res.send({ status: 'success', payload: toPublicUser(user) });
    } catch (error) {
      return next(error);
    }
  };

  updateUser = async (req, res, next) => {
    try {
      const { uid } = req.params;
      const updateBody = req.body;

      if (!isValidObjectId(uid)) {
        return res.status(400).send({ status: 'error', error: 'Invalid user id' });
      }

      const user = await usersService.getUserById(uid);
      if (!user) {
        return res.status(404).send({ status: 'error', error: 'User not found' });
      }

      const result = await usersService.update(uid, updateBody);
      return res.send({
        status: 'success',
        message: 'User updated',
        payload: toPublicUser(result),
      });
    } catch (error) {
      return next(error);
    }
  };

  deleteUser = async (req, res, next) => {
    try {
      const { uid } = req.params;

      if (!isValidObjectId(uid)) {
        return res.status(400).send({ status: 'error', error: 'Invalid user id' });
      }

      const user = await usersService.getUserById(uid);
      if (!user) {
        return res.status(404).send({ status: 'error', error: 'User not found' });
      }

      await usersService.delete(uid);
      return res.send({ status: 'success', message: 'User deleted' });
    } catch (error) {
      return next(error);
    }
  };
}

export default new UsersController();
