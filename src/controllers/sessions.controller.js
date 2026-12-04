import jwt from 'jsonwebtoken';

import { environment } from '../config/config.js';
import { usersService } from '../services/index.js';
import { createHash, passwordValidation } from '../utils/index.js';
import UserDTO from '../dto/User.dto.js';
import CustomError from '../errors/CustomError.js';

const register = async (req, res, next) => {
  try {
    const { first_name, last_name, email, password } = req.body;

    if (!first_name || !last_name || !email || !password) {
      return res.status(400).send({ status: 'error', error: 'Incomplete values' });
    }

    const exists = await usersService.getUserByEmail(email);
    if (exists) {
      return res.status(400).send({ status: 'error', error: 'User already exists' });
    }

    const hashedPassword = await createHash(password);
    const result = await usersService.create({
      first_name,
      last_name,
      email,
      password: hashedPassword,
    });

    return res.send({ status: 'success', payload: result._id });
  } catch (error) {
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw CustomError.createError({
        name: 'LOGIN_ERROR',
        message: 'No se ha podido iniciar sesion',
        cause: 'Faltan campos de autenticacion',
        code: 5,
      });
    }

    const user = await usersService.getUserByEmail(email);
    if (!user) {
      return res.status(404).send({ status: 'error', error: "User doesn't exist" });
    }

    const isValidPassword = await passwordValidation(user, password);
    if (!isValidPassword) {
      return res.status(400).send({ status: 'error', error: 'Incorrect password' });
    }

    const userDto = UserDTO.getUserTokenFrom(user);
    const token = jwt.sign(userDto, environment.JWT_SECRET, { expiresIn: '1h' });

    return res
      .cookie('coderCookie', token, { maxAge: 3600000 })
      .send({ status: 'success', message: 'Logged in' });
  } catch (error) {
    return next(error);
  }
};

const current = async (req, res, next) => {
  try {
    const cookie = req.cookies.coderCookie;
    if (!cookie) {
      return res.status(401).send({ status: 'error', error: 'No autenticado' });
    }

    const user = jwt.verify(cookie, environment.JWT_SECRET);
    return res.send({ status: 'success', payload: user });
  } catch (error) {
    return next(error);
  }
};

const unprotectedLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).send({ status: 'error', error: 'Incomplete values' });
    }

    const user = await usersService.getUserByEmail(email);
    if (!user) {
      return res.status(404).send({ status: 'error', error: "User doesn't exist" });
    }

    const isValidPassword = await passwordValidation(user, password);
    if (!isValidPassword) {
      return res.status(400).send({ status: 'error', error: 'Incorrect password' });
    }

    const token = jwt.sign(user.toObject(), environment.JWT_SECRET, { expiresIn: '1h' });
    return res
      .cookie('unprotectedCookie', token, { maxAge: 3600000 })
      .send({ status: 'success', message: 'Unprotected Logged in' });
  } catch (error) {
    return next(error);
  }
};

const unprotectedCurrent = async (req, res, next) => {
  try {
    const cookie = req.cookies.unprotectedCookie;
    if (!cookie) {
      return res.status(401).send({ status: 'error', error: 'No autenticado' });
    }

    const user = jwt.verify(cookie, environment.JWT_SECRET);
    return res.send({ status: 'success', payload: user });
  } catch (error) {
    return next(error);
  }
};

export default {
  current,
  login,
  register,
  unprotectedLogin,
  unprotectedCurrent,
};
