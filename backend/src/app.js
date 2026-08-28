import path from "path";
import express from "express";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import authRouter from "./routes/auth.route.js";
import productRouter from "./routes/product.route.js";
import cartRouter from "./routes/cart.route.js";
import orderRouter from "./routes/order.route.js";
import cors from "cors";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20"
import { config } from "./config/config.js";
import rateLimit from "express-rate-limit";
import { AutoCartGateway } from './autocartSdk.js';
import productModel from "./models/product.model.js"


const app = express();

app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(cors({
    origin: config.CLIENT_URL,
    methods: [ "GET", "POST", "PUT", "PATCH", "DELETE" ],
    credentials: true
}))

// Rate limiter for auth routes — max 20 requests per 15 minutes per IP
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests, please try again later.", success: false },
});

app.use(passport.initialize());
passport.use(new GoogleStrategy({
    clientID: config.GOOGLE_CLIENT_ID,
    clientSecret: config.GOOGLE_CLIENT_SECRET,
    callbackURL: "/api/auth/google/callback"
}, (accessToken, refreshToken, profile, done) => {
    return done(null, profile);
}))

app.get("/api/health", (_req, res) => {
    res.status(200).json({ message: "Server is running" });
});

app.use("/api/auth", authLimiter, authRouter);

app.use("/api/products", productRouter);    

app.use("/api/cart", cartRouter);
app.use("/api/orders", orderRouter);


const autocart = new AutoCartGateway({
  merchantKey: 'merch_test_123',
  merchantSecret: 'super_secret_key_999',
  nexusUrl: 'http://localhost:5000', 
  
  fetchCatalog: async () => {
    const allProducts = await productModel.find();
    
    return allProducts.map(p => {
      // Sum the stock of all variants
      const totalStock = p.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) || 0;
      
      return { 
        sku: p._id.toString(), 
        name: p.title, 
        price: p.price.amount, 
        stock: totalStock // Using the calculated total!
      };
    }); 
  },
  
  fetchProduct: async (sku) => {
    const p = await productModel.findById(sku);
    if (!p) return null;
    
    const totalStock = p.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) || 0;
    
    return { 
      sku: p._id.toString(), 
      price: p.price.amount, 
      stock: totalStock 
    };
  }
});

app.use("/api/autocart", autocart.createRouter());

const _dirname = path.resolve();

// Serve static files from the public directory
app.use(express.static(path.join(_dirname, "/public")));

// Catch-all route to serve the frontend application
app.use((req, res) => {
    res.sendFile(path.resolve(_dirname, "public", "index.html"));
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({
        message: err.message || "Internal server error",
        success: false,
    });
});

export default app;


