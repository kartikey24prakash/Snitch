import {Router} from "express";
import { register ,login, logout, googleCallback, getMe, updateMe, changePassword} from "../controllers/auth.controller.js";
import passport from "passport";


import { validateRegisterUser ,validateLoginUser} from "../validator/auth.validator.js";
import { config } from "../config/config.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";
const router = Router();



router.post('/register',validateRegisterUser,register)
router.post('/login',validateLoginUser,login)

router.get('/google', 
    passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback',
     passport.authenticate('google', {session: false,
        failureRedirect: config.Node_ENV === 'development' ? 'http://localhost:5173/login' : '/login' }),
     googleCallback
)


/**
 * @route GET /api/auth/me
 * @description Get the authenticated user's profile
 * @access Private
 */
router.get('/me',authenticateUser,getMe)

router.put('/me', authenticateUser, updateMe)
router.put('/me/password', authenticateUser, changePassword)

router.post('/logout', logout)

export default router;