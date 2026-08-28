import React, { useEffect, useState, useMemo } from 'react';
import { useProduct } from '../hooks/useProduct';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import Skeleton from '../../Shared/Components/Skeleton';
import EmptyState from '../../Shared/Components/EmptyState';
import { isOutOfStock } from '../../Shared/utils/stockUtils';

const Dashboard = () => {
    const { handleGetSellerProduct } = useProduct();
    const sellerProducts = useSelector(state => state.product.sellerProducts || []);
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let ignore = false;
        async function fetchSellerProducts() {
            setIsLoading(true);
            try {
                await handleGetSellerProduct();
            } catch (err) {
                console.error("Failed to fetch seller products", err);
            } finally {
                if (!ignore) setIsLoading(false);
            }
        }
        fetchSellerProducts();
        return () => { ignore = true; };
    }, []);

    // ── Compute Stats Bar ──
    const stats = useMemo(() => {
        const totalListings = sellerProducts.length;
        const totalVariants = sellerProducts.reduce((acc, p) => acc + (p.variants?.length || 0), 0);
        const totalStock = sellerProducts.reduce((acc, p) => {
            if (p.variants && p.variants.length > 0) {
                return acc + p.variants.reduce((vAcc, v) => vAcc + (v.stock || 0), 0);
            }
            return acc + (p.stock || 0);
        }, 0);
        const avgPrice = totalListings > 0
            ? Math.round(sellerProducts.reduce((acc, p) => acc + (p.price?.amount || 0), 0) / totalListings)
            : 0;

        return { totalListings, totalVariants, totalStock, avgPrice };
    }, [sellerProducts]);

    return (
        <>
            {/* Google Fonts */}
            <link
                href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap"
                rel="stylesheet"
            />

            <div
                className="min-h-screen selection:bg-[#C9A96E]/30"
                style={{ backgroundColor: '#fbf9f6', fontFamily: "'Inter', sans-serif" }}
            >
                <div className="max-w-7xl mx-auto px-8 lg:px-16 xl:px-24">

                    {/* ── Top Bar ── */}
                    <div className="pt-10 pb-0 flex items-center gap-5">
                        <button
                            onClick={() => navigate(-1)}
                            className="text-lg transition-colors duration-200 leading-none cursor-pointer"
                            style={{ color: '#B5ADA3' }}
                            aria-label="Go back"
                            onMouseEnter={e => e.currentTarget.style.color = '#C9A96E'}
                            onMouseLeave={e => e.currentTarget.style.color = '#B5ADA3'}
                        >
                            ←
                        </button>
                        <span
                            className="text-xs font-medium tracking-[0.32em] uppercase"
                            style={{ fontFamily: "'Cormorant Garamond', serif", color: '#C9A96E' }}
                        >
                            Snitch Seller Vault
                        </span>
                    </div>

                    {/* ── Page Header ── */}
                    <div className="pt-10 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6 overflow-hidden">
                        <div>
                            <h1
                                className="text-4xl lg:text-5xl font-light leading-tight"
                                style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1b1c1a' }}
                            >
                                Your Vault
                            </h1>
                            {/* Gold rule separator */}
                            <div className="mt-4 w-14 h-px" style={{ backgroundColor: '#C9A96E' }} />
                        </div>

                        <button
                            onClick={() => navigate('/seller/create-product')}
                            className="py-4 px-8 text-[11px] uppercase tracking-[0.3em] font-medium transition-all duration-300 w-full md:w-auto text-center cursor-pointer"
                            style={{
                                backgroundColor: '#1b1c1a',
                                color: '#fbf9f6',
                                fontFamily: "'Inter', sans-serif"
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.backgroundColor = '#C9A96E';
                                e.currentTarget.style.color = '#1b1c1a';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.backgroundColor = '#1b1c1a';
                                e.currentTarget.style.color = '#fbf9f6';
                            }}
                        >
                            New Listing
                        </button>
                    </div>

                    {/* ── Stats Bar ── */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
                        {[
                            { label: 'Total Listings', value: stats.totalListings },
                            { label: 'Active Variants', value: stats.totalVariants },
                            { label: 'Total Stock Units', value: stats.totalStock },
                            { label: 'Avg Piece Price', value: `INR ${stats.avgPrice.toLocaleString()}` },
                        ].map((stat, idx) => (
                            <div
                                key={idx}
                                className="p-6 transition-all duration-300 border border-transparent hover:border-[#e4e2df]"
                                style={{ backgroundColor: '#f5f3f0' }}
                            >
                                <p className="text-[9px] uppercase tracking-[0.2em] mb-2 font-medium" style={{ color: '#7A6E63' }}>
                                    {stat.label}
                                </p>
                                <p className="text-3xl font-light" style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1b1c1a' }}>
                                    {isLoading ? '—' : stat.value}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* ── Product Grid or Skeletons ── */}
                    {isLoading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16 pb-24">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <Skeleton key={i} variant="product-card" />
                            ))}
                        </div>
                    ) : sellerProducts && sellerProducts.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16 pb-24">
                            {sellerProducts.map(product => {
                                const imageUrl = product.images && product.images.length > 0
                                    ? product.images[0].url
                                    : '/snitch_editorial_warm.png';

                                const outOfStock = isOutOfStock(product);

                                return (
                                    <div
                                        onClick={() => { navigate(`/seller/product/${product._id}`) }}
                                        key={product._id}
                                        className="group cursor-pointer flex flex-col"
                                    >
                                        {/* Image Container */}
                                        <div className="aspect-[4/5] overflow-hidden mb-6 relative" style={{ backgroundColor: '#f5f3f0' }}>
                                            <img
                                                src={imageUrl}
                                                alt={product.title}
                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                            />
                                            {outOfStock && (
                                                <div
                                                    className="absolute inset-0 flex items-center justify-center"
                                                    style={{ backgroundColor: 'rgba(251,249,246,0.75)' }}
                                                >
                                                    <span
                                                        className="text-[9px] uppercase tracking-[0.25em] font-medium px-3 py-1 border"
                                                        style={{ color: '#7A6E63', borderColor: '#d0c5b5', backgroundColor: '#fbf9f6' }}
                                                    >
                                                        Out of Stock
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Product Details */}
                                        <div className="flex flex-col gap-2">
                                            <div className="flex items-start justify-between gap-4">
                                                <h3
                                                    className="text-xl leading-snug transition-colors duration-300 group-hover:text-[#C9A96E]"
                                                    style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1b1c1a' }}
                                                >
                                                    {product.title}
                                                </h3>
                                            </div>

                                            <p
                                                className="text-[12px] line-clamp-2 leading-relaxed"
                                                style={{ color: '#7A6E63' }}
                                            >
                                                {product.description}
                                            </p>

                                            <div className="mt-2 flex items-center justify-between">
                                                <span
                                                    className="text-[10px] uppercase tracking-[0.2em] font-medium"
                                                    style={{ color: '#1b1c1a' }}
                                                >
                                                    {product.price?.currency} {product.price?.amount?.toLocaleString()}
                                                </span>
                                                <span className="text-[10px] uppercase tracking-[0.15em]" style={{ color: '#C9A96E' }}>
                                                    {product.variants?.length || 0} variants
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="pb-24">
                            <EmptyState
                                icon="box"
                                title="Empty Vault"
                                description="You haven't added any curated pieces to your archive yet. Begin by creating a new listing."
                                action={{ label: "Create First Listing", to: "/seller/create-product" }}
                            />
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default Dashboard;