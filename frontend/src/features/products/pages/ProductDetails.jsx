import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { useProduct } from '../hooks/useProduct';
import { useCart } from '../../cart/hook/useCart';
import { useToast } from '../../Shared/context/ToastContext';
import ImageLightbox from '../components/ImageLightbox';
import Skeleton from '../../Shared/Components/Skeleton';

const ProductDetail = () => {
    const { productId } = useParams();
    const [ product, setProduct ] = useState(null);
    const [ isLoading, setIsLoading ] = useState(true);
    const [ selectedImage, setSelectedImage ] = useState(0);
    const [ selectedAttributes, setSelectedAttributes ] = useState({});
    const [ isLightboxOpen, setIsLightboxOpen ] = useState(false);
    const [ isAddingToCart, setIsAddingToCart ] = useState(false);

    const { handleGetProductById } = useProduct();
    const { handleAddItem } = useCart();
    const { showToast } = useToast();
    const navigate = useNavigate();

    async function fetchProductDetails() {
        setIsLoading(true);
        try {
            const data = await handleGetProductById(productId);
            setProduct(data?.product || data);
        } catch (error) {
            console.error("Failed to fetch product details", error);
            showToast("Failed to load piece details", "error");
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        fetchProductDetails();
    }, [ productId ]);

    useEffect(() => {
        if (product?.variants?.length > 0) {
            setSelectedAttributes(product.variants[0].attributes || {});
        }
    }, [ product ]);

    const activeVariant = useMemo(() => {
        if (!product?.variants || product.variants.length === 0) return null;
        return product.variants.find(v => {
            if (!v.attributes) return false;
            const vKeys = Object.keys(v.attributes);
            const sKeys = Object.keys(selectedAttributes);
            const isMatch = vKeys.every(k => v.attributes[k] === selectedAttributes[k]);
            return vKeys.length === sKeys.length && isMatch;
        }) || product.variants[0];
    }, [product, selectedAttributes]);

    const availableAttributes = useMemo(() => {
        if (!product?.variants) return {};
        const attrs = {};
        product.variants.forEach(variant => {
            if (variant.attributes) {
                Object.entries(variant.attributes).forEach(([key, value]) => {
                    if (!attrs[key]) attrs[key] = new Set();
                    attrs[key].add(value);
                });
            }
        });
        Object.keys(attrs).forEach(key => {
            attrs[key] = Array.from(attrs[key]);
        });
        return attrs;
    }, [product]);

    useEffect(() => {
        setSelectedImage(0);
    }, [activeVariant]);

    const handleAttributeChange = (attrName, value) => {
        const newAttrs = { ...selectedAttributes, [attrName]: value };
        
        const exactMatch = product.variants.find(v => {
            const vAttrs = v.attributes || {};
            return Object.keys(newAttrs).every(k => newAttrs[k] === vAttrs[k]) &&
                   Object.keys(vAttrs).every(k => newAttrs[k] === vAttrs[k]);
        });

        if (exactMatch) {
            setSelectedAttributes(exactMatch.attributes);
        } else {
            const fallbackVariant = product.variants.find(v => v.attributes && v.attributes[attrName] === value);
            if (fallbackVariant) {
                setSelectedAttributes(fallbackVariant.attributes);
            } else {
                setSelectedAttributes(newAttrs);
            }
        }
    };

    const currentStock = activeVariant
        ? (activeVariant.stock ?? 0)
        : (product?.stock ?? 0);

    const isOutOfStock = currentStock <= 0;

    const onAddToCart = async () => {
        if (isOutOfStock) {
            showToast("This piece is currently out of stock", "error");
            return;
        }

        try {
            setIsAddingToCart(true);
            await handleAddItem({
                productId: product._id,
                variantId: activeVariant?._id
            });
            showToast(`Added "${product.title}" to your selection`, "success");
        } catch (error) {
            console.error(error);
            showToast("Failed to add to bag. Please sign in.", "error");
        } finally {
            setIsAddingToCart(false);
        }
    };

    const onBuyNow = async () => {
        if (isOutOfStock) {
            showToast("This piece is currently out of stock", "error");
            return;
        }

        try {
            await handleAddItem({
                productId: product._id,
                variantId: activeVariant?._id
            });
            navigate('/cart');
        } catch (error) {
            console.error(error);
            showToast("Please sign in to proceed with purchase", "error");
            navigate('/login');
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen selection:bg-[#C9A96E]/30 pb-24" style={{ backgroundColor: '#fbf9f6', fontFamily: "'Inter', sans-serif" }}>
                <div className="max-w-7xl mx-auto px-8 lg:px-16 xl:px-24 pt-12 lg:pt-20">
                    <div className="flex flex-col lg:flex-row gap-12 lg:gap-24 items-start">
                        <div className="w-full lg:w-[70%] flex flex-col-reverse md:flex-row gap-4 lg:gap-6">
                            <div className="hidden md:flex flex-col gap-4 w-24">
                                {Array.from({ length: 4 }).map((_, i) => (
                                    <Skeleton key={i} height="90px" />
                                ))}
                            </div>
                            <div className="flex-1 aspect-[4/5]">
                                <Skeleton height="100%" />
                            </div>
                        </div>
                        <div className="w-full lg:w-[30%] space-y-6 pt-4">
                            <Skeleton height="36px" width="80%" />
                            <Skeleton height="20px" width="40%" />
                            <div className="h-px bg-[#e4e2df] my-6" />
                            <Skeleton height="80px" width="100%" />
                            <Skeleton height="50px" width="100%" />
                            <Skeleton height="50px" width="100%" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center selection:bg-[#C9A96E]/30" style={{ backgroundColor: '#fbf9f6' }}>
                <p style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1b1c1a' }} className="text-3xl font-light mb-4">
                    Piece not found.
                </p>
                <Link to="/" className="text-[10px] uppercase tracking-[0.2em] underline" style={{ color: '#C9A96E' }}>
                    Return to Collection
                </Link>
            </div>
        );
    }

    const displayImages = (activeVariant?.images && activeVariant.images.length > 0) 
        ? activeVariant.images 
        : (product.images && product.images.length > 0 ? product.images : [ { url: '/snitch_editorial_warm.png' } ]);

    const displayPrice = activeVariant?.price?.amount 
        ? activeVariant.price 
        : product.price;

    return (
        <>
            {/* Google Fonts */}
            <link
                href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap"
                rel="stylesheet"
            />

            <div
                className="min-h-screen selection:bg-[#C9A96E]/30 pb-24"
                style={{ backgroundColor: '#fbf9f6', fontFamily: "'Inter', sans-serif" }}
            >
                <div className="max-w-7xl mx-auto px-8 lg:px-16 xl:px-24 pt-12 lg:pt-20">
                    <div className="flex flex-col lg:flex-row gap-12 lg:gap-24 items-start">

                        {/* ── LEFT: Image Gallery ── */}
                        <div className="w-full lg:w-[70%] flex flex-col-reverse md:flex-row gap-4 lg:gap-6">

                            {/* Thumbnails */}
                            {displayImages.length > 1 && (
                                <div className="flex flex-row md:flex-col gap-4 overflow-x-auto md:overflow-y-auto pb-2 md:pb-0 scrollbar-hide w-full md:w-20 lg:w-24 flex-shrink-0 md:max-h-[calc(100vh-200px)]">
                                    {displayImages.map((img, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setSelectedImage(idx)}
                                            className={`flex-shrink-0 w-20 md:w-full aspect-[4/5] overflow-hidden transition-all duration-300 cursor-pointer ${selectedImage === idx ? 'opacity-100 ring-1 ring-[#C9A96E] ring-offset-2' : 'opacity-50 hover:opacity-100'}`}
                                            style={{ backgroundColor: '#f5f3f0', '--tw-ring-offset-color': '#fbf9f6' }}
                                        >
                                            <img
                                                src={img.url} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Main Image with Zoom Trigger */}
                            <div
                                className="relative w-full aspect-[4/5] overflow-hidden group cursor-zoom-in"
                                style={{ backgroundColor: '#f5f3f0' }}
                                onClick={() => setIsLightboxOpen(true)}
                            >
                                <img
                                    src={displayImages[ selectedImage ]?.url || displayImages[ 0 ]?.url}
                                    alt={product.title}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />

                                {/* Out of stock badge on detail */}
                                {isOutOfStock && (
                                    <div
                                        className="absolute top-6 left-6 px-4 py-2 border text-[9px] uppercase tracking-[0.25em] font-medium"
                                        style={{ backgroundColor: 'rgba(251,249,246,0.9)', borderColor: '#d0c5b5', color: '#8b2a2a' }}
                                    >
                                        Out of Stock
                                    </div>
                                )}

                                {/* Lightbox Hint */}
                                <div
                                    className="absolute bottom-4 right-4 px-3 py-1.5 text-[9px] uppercase tracking-[0.18em] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center gap-1.5"
                                    style={{ backgroundColor: 'rgba(27,28,26,0.7)', color: '#fbf9f6' }}
                                >
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="11" cy="11" r="8" />
                                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                        <line x1="11" y1="8" x2="11" y2="14" />
                                        <line x1="8" y1="11" x2="14" y2="11" />
                                    </svg>
                                    Inspect Piece
                                </div>

                                {displayImages.length > 1 && (
                                    <>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedImage(prev => prev === 0 ? displayImages.length - 1 : prev - 1);
                                            }}
                                            className="absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 border cursor-pointer"
                                            style={{ backgroundColor: 'rgba(251,249,246,0.85)', borderColor: '#e4e2df', color: '#1b1c1a' }}
                                            aria-label="Previous image"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M15 19l-7-7 7-7" /></svg>
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedImage(prev => prev === displayImages.length - 1 ? 0 : prev + 1);
                                            }}
                                            className="absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 border cursor-pointer"
                                            style={{ backgroundColor: 'rgba(251,249,246,0.85)', borderColor: '#e4e2df', color: '#1b1c1a' }}
                                            aria-label="Next image"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M9 5l7 7-7 7" /></svg>
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* ── RIGHT: Product Details ── */}
                        <div className="w-full lg:w-[30%] lg:sticky lg:top-24 flex flex-col pt-4">

                            <h1
                                className="text-4xl md:text-5xl lg:text-6xl font-light leading-[1.05] mb-6"
                                style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1b1c1a' }}
                            >
                                {product.title}
                            </h1>

                            <div className="mb-6">
                                <span
                                    className="text-sm uppercase tracking-[0.2em] font-medium"
                                    style={{ color: '#1b1c1a' }}
                                >
                                    {displayPrice?.currency} {displayPrice?.amount?.toLocaleString()}
                                </span>
                            </div>

                            <div className="h-px w-full mb-8" style={{ backgroundColor: '#e4e2df' }} />

                            {/* Options/Variants */}
                            {Object.entries(availableAttributes).map(([attrName, values]) => (
                                <div key={attrName} className="mb-6">
                                    <h3 className="text-[10px] uppercase tracking-[0.24em] font-medium mb-3" style={{ color: '#C9A96E' }}>
                                        {attrName}
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {values.map(val => {
                                            const isSelected = selectedAttributes[attrName] === val;
                                            return (
                                                <button
                                                    key={val}
                                                    onClick={() => handleAttributeChange(attrName, val)}
                                                    className={`px-4 py-2 text-[11px] uppercase tracking-[0.15em] font-medium transition-all duration-300 border cursor-pointer ${isSelected ? 'border-[#1b1c1a] bg-[#1b1c1a] text-[#fbf9f6]' : 'border-[#d0c5b5] text-[#1b1c1a] hover:border-[#1b1c1a]'}`}
                                                    style={isSelected ? {} : { backgroundColor: 'transparent' }}
                                                >
                                                    {val}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}

                            {/* Stock Information */}
                            <div className="mb-6">
                                <span className={`text-[10px] uppercase tracking-[0.2em] font-medium ${!isOutOfStock ? 'text-green-800' : 'text-red-800'}`}>
                                    {!isOutOfStock ? `${currentStock} available in archive` : 'Currently out of stock'}
                                </span>
                            </div>

                            <div className="mb-10">
                                <h3 className="text-[10px] uppercase tracking-[0.24em] font-medium mb-4" style={{ color: '#C9A96E' }}>
                                    The Details
                                </h3>
                                <p className="text-sm leading-relaxed" style={{ color: '#7A6E63' }}>
                                    {product.description}
                                </p>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-col gap-4 mt-auto">
                                <button
                                    disabled={isOutOfStock || isAddingToCart}
                                    onClick={onAddToCart}
                                    className="w-full py-4 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                    style={{
                                        backgroundColor: '#1b1c1a',
                                        color: '#fbf9f6',
                                        fontFamily: "'Inter', sans-serif"
                                    }}
                                    onMouseEnter={e => {
                                        if (!isOutOfStock) {
                                            e.currentTarget.style.backgroundColor = '#C9A96E';
                                            e.currentTarget.style.color = '#1b1c1a';
                                        }
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.backgroundColor = '#1b1c1a';
                                        e.currentTarget.style.color = '#fbf9f6';
                                    }}
                                >
                                    {isOutOfStock ? 'Out of Stock' : isAddingToCart ? 'Adding to Bag...' : 'Add to Bag'}
                                </button>

                                <button
                                    disabled={isOutOfStock}
                                    onClick={onBuyNow}
                                    className="w-full py-4 text-[11px] uppercase tracking-[0.25em] font-medium transition-all duration-300 border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                    style={{
                                        backgroundColor: 'transparent',
                                        borderColor: '#d0c5b5',
                                        color: '#1b1c1a',
                                        fontFamily: "'Inter', sans-serif"
                                    }}
                                    onMouseEnter={e => {
                                        if (!isOutOfStock) e.currentTarget.style.borderColor = '#C9A96E';
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.borderColor = '#d0c5b5';
                                    }}
                                >
                                    Instant Checkout
                                </button>
                            </div>

                            {/* Extra elegant details */}
                            <div className="mt-12 space-y-4 text-[10px] uppercase tracking-[0.1em]" style={{ color: '#B5ADA3' }}>
                                <div className="flex justify-between border-b pb-3" style={{ borderColor: '#e4e2df' }}>
                                    <span>Shipping</span>
                                    <span>Complimentary over INR 15,000</span>
                                </div>
                                <div className="flex justify-between border-b pb-3" style={{ borderColor: '#e4e2df' }}>
                                    <span>Returns</span>
                                    <span>Within 14 days of delivery</span>
                                </div>
                                <div className="flex justify-between border-b pb-3" style={{ borderColor: '#e4e2df' }}>
                                    <span>Authenticity</span>
                                    <span>100% Guaranteed</span>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>

            {/* ── Image Lightbox Portal ── */}
            {isLightboxOpen && (
                <ImageLightbox
                    images={displayImages}
                    startIndex={selectedImage}
                    onClose={() => setIsLightboxOpen(false)}
                />
            )}
        </>
    );
};

export default ProductDetail;