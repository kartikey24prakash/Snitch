import productModel from "../models/product.model.js";
import userModel from "../models/user.model.js";
import { uploadFile } from "../services/storage.service.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createProduct = asyncHandler(async (req, res) => {

    const {title, description , priceAmount, priceCurrency} = req.body

    const seller = req.user

    const images = await Promise.all(req.files.map(async (file)=>{
        return await uploadFile({
            buffer: file.buffer,
            fileName: file.originalname
        })
    }))

    const product = await productModel.create({
        title,
        description,
        price:{
            amount: priceAmount,
            currency: priceCurrency
        },
        images,
        seller:seller._id
    })

    res.status(201).json({
        message: "Product created successfully",
        success: true,
        product
    })
})

export const getSellerProducts = asyncHandler(async (req, res) => {
    const seller = req.user;

    const products = await productModel.find({ seller: seller._id });


    res.status(200).json({
        message: "Products fetched successfully",
        success: true,
        products
    })
})

export const getAllProducts = asyncHandler(async (req, res) => {
    const { search = "", page = 1, limit = 20 } = req.query;

    const filter = search
        ? { title: { $regex: search, $options: "i" } }
        : {};

    const skip = (Number(page) - 1) * Number(limit);

    const [products, total] = await Promise.all([
        productModel.find(filter).skip(skip).limit(Number(limit)),
        productModel.countDocuments(filter),
    ]);

    return res.status(200).json({
        message: "Products fetched successfully",
        success: true,
        products,
        total,
        page: Number(page),
    })
})


export const getProductDetails = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const product = await productModel.findById(id)

    if (!product) {
        return res.status(404).json({
            message: "Product not found",
            success: false
        })
    }

    return res.status(200).json({
        message: "Product details fetched successfully",
        success: true,
        product
    })
})



export const addProductVariant = asyncHandler(async (req, res) => {

    const productId = req.params.productId;

    const product = await productModel.findOne({
        _id: productId,
        seller: req.user._id
    });

    if (!product) {
        return res.status(404).json({
            message: "Product not found",
            success: false
        })
    }

    const files = req.files;
    const images = [];
    if (files || files.length !== 0) {
        (await Promise.all(files.map(async (file) => {
            const image = await uploadFile({
                buffer: file.buffer,
                fileName: file.originalname
            })
            return image
        }))).map(image => images.push(image))
    }

    const price = req.body.priceAmount
    const stock = req.body.stock
    const attributes = JSON.parse(req.body.attributes || "{}")

    // console.log(price)

    product.variants.push({
        images,
        price: {
            amount: Number(price) || product.price.amount,
            currency: req.body.priceCurrency || product.price.currency
        },
        stock,
        attributes
    })

    await product.save();

    return res.status(200).json({
        message: "Product variant added successfully",
        success: true,
        product
    })

})

export const updateProduct = asyncHandler(async (req, res) => {
    const { productId } = req.params;

    const product = await productModel.findOne({
        _id: productId,
        seller: req.user._id,
    });

    if (!product) {
        return res.status(404).json({
            message: "Product not found",
            success: false,
        });
    }

    const { title, description, priceAmount, priceCurrency } = req.body;

    if (title) product.title = title;
    if (description) product.description = description;
    if (priceAmount) product.price.amount = priceAmount;
    if (priceCurrency) product.price.currency = priceCurrency;

    if (req.files && req.files.length > 0) {
        const newImages = await Promise.all(req.files.map(file =>
            uploadFile({ buffer: file.buffer, fileName: file.originalname })
        ));
        product.images = newImages;
    }

    await product.save();

    return res.status(200).json({
        message: "Product updated successfully",
        success: true,
        product,
    });
})

export const deleteProduct = asyncHandler(async (req, res) => {
    const { productId } = req.params;

    const product = await productModel.findOneAndDelete({
        _id: productId,
        seller: req.user._id,
    });

    if (!product) {
        return res.status(404).json({
            message: "Product not found",
            success: false,
        });
    }

    return res.status(200).json({
        message: "Product deleted successfully",
        success: true,
    });
})