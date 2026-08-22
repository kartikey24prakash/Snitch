import expres from 'express';
import { authenticateSeller } from '../middlewares/auth.middleware.js';
import { createProduct , getSellerProducts} from '../controllers/product.controller.js';
import multer from 'multer';
import { getAllProducts ,getProductDetails,addProductVariant, updateProduct, deleteProduct} from '../controllers/product.controller.js';
import { createProductValidator } from '../validator/prouct.validator.js';

const upload = multer ({
    storage: multer.memoryStorage(),
    limits: {fileSize: 5 * 1024 * 1024 // 5MB
    }
})


const router = expres.Router();


/**
 * @route POST /api/products
 * @description Create a new product
 * @access Private (Seller only)
 */
router.post("/",authenticateSeller,upload.array("images", 7),createProductValidator,createProduct)


/**
 * @route GET /api/products/seller
 * @description Get all products of the authenticated seller
 * @access Private (Seller only)
 */
router.get("/seller", authenticateSeller, getSellerProducts)


router.get("/",getAllProducts)


/**
 * @route GET /api/products/detail/:id
 * @description Get product details by ID
 * @access Public
 */
router.get("/detail/:id", getProductDetails)



/**
 * @route POST /api/products/:productId/variants
 * @description Add a new variant to a product
 * @access Private (Seller only)
 */

router.post("/:productId/variants", authenticateSeller , upload.array("images", 7), addProductVariant)

/**
 * @route PUT /api/products/:productId
 * @description Update a product (title, description, price, images)
 * @access Private (Seller only)
 */
router.put("/:productId", authenticateSeller, upload.array("images", 7), updateProduct)

/**
 * @route DELETE /api/products/:productId
 * @description Delete a product
 * @access Private (Seller only)
 */
router.delete("/:productId", authenticateSeller, deleteProduct)

export default router;