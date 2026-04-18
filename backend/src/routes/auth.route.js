import {Router} from "express";
import { register ,login,googleCallback} from "../controllers/auth.controller.js";
import passport from "passport";


import { validateRegisterUser ,validateLoginUser} from "../validator/auth.validator.js";
import { config } from "../config/config.js";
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
export default router;