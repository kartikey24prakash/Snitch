import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useProduct } from '../hooks/useProduct';
import { useNavigate } from 'react-router';
import { useDebounce } from '../../Shared/hooks/useDebounce';
import { isOutOfStock } from '../../Shared/utils/stockUtils';
import Skeleton from '../../Shared/Components/Skeleton';
import EmptyState from '../../Shared/Components/EmptyState';
import { setSearchQuery, setCurrentPage } from '../state/product.slice';

const Home = () => {
    const products = useSelector(state => state.product.products);
    const totalProducts = useSelector(state => state.product.totalProducts);
    const searchQuery = useSelector(state => state.product.searchQuery);
    const currentPage = useSelector(state => state.product.currentPage);
    
    const [searchTerm, setSearchTerm] = useState(searchQuery || '');
    const debouncedSearch = useDebounce(searchTerm, 400);
    const [isLoading, setIsLoading] = useState(true);

    const { handleGetAllProducts } = useProduct();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const limit = 12;

    useEffect(() => {
        dispatch(setSearchQuery(debouncedSearch));
        dispatch(setCurrentPage(1));
    }, [debouncedSearch, dispatch]);

    useEffect(() => {
        let ignore = false;
        async function fetchProducts() {
            setIsLoading(true);
            try {
                await handleGetAllProducts({
                    search: searchQuery,
                    page: currentPage,
                    limit,
                });
            } catch (err) {
                console.error("Failed to fetch products", err);
            } finally {
                if (!ignore) setIsLoading(false);
            }
        }
        fetchProducts();
        return () => { ignore = true; };
    }, [searchQuery, currentPage]);

    const totalPages = Math.ceil((totalProducts || products.length) / limit) || 1;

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
                    {/* ── Hero / Header ── */}
                    <div className="pt-20 pb-12 text-center flex flex-col items-center">
                        <span className="text-[10px] uppercase tracking-[0.24em] font-medium mb-6" style={{ color: '#C9A96E' }}>
                            The Collection
                        </span>
                        <h1
                            className="text-5xl lg:text-7xl font-light leading-tight mb-6"
                            style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1b1c1a' }}
                        >
                            Curated Archive
                        </h1>
                        <p className="max-w-xl mx-auto text-sm leading-relaxed mb-10" style={{ color: '#7A6E63' }}>
                            Discover our latest curation of premium minimalist pieces, meticulously designed for effortless elegance and enduring quality.
                        </p>

                        {/* ── Search Bar ── */}
                        <div className="w-full max-w-md relative flex items-center mb-8">
                            <input
                                type="text"
                                placeholder="SEARCH THE ARCHIVE..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pb-3 text-[11px] uppercase tracking-[0.2em] outline-none text-center bg-transparent border-b transition-colors duration-300"
                                style={{
                                    borderColor: searchTerm ? '#1b1c1a' : '#d0c5b5',
                                    color: '#1b1c1a',
                                    fontFamily: "'Inter', sans-serif",
                                }}
                            />
                            {searchTerm && (
                                <button
                                    onClick={() => setSearchTerm('')}
                                    className="absolute right-0 bottom-3 text-xs opacity-50 hover:opacity-100 cursor-pointer"
                                    style={{ color: '#1b1c1a' }}
                                >
                                    CLEAR
                                </button>
                            )}
                        </div>
                    </div>

                    {/* ── Product Grid or Skeletons ── */}
                    {isLoading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16 pb-32">
                            {Array.from({ length: 8 }).map((_, i) => (
                                <Skeleton key={i} variant="product-card" />
                            ))}
                        </div>
                    ) : products && products.length > 0 ? (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16 pb-20">
                                {products.map(product => {
                                    const imageUrl = product.images && product.images.length > 0
                                        ? product.images[0].url
                                        : '/snitch_editorial_warm.png';

                                    const outOfStock = isOutOfStock(product);

                                    return (
                                        <div
                                            onClick={() => navigate(`/product/${product._id}`)}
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
                                                <h3
                                                    className="text-xl leading-snug transition-colors duration-300 group-hover:text-[#C9A96E]"
                                                    style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1b1c1a' }}
                                                >
                                                    {product.title}
                                                </h3>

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
                                                    {outOfStock && (
                                                        <span className="text-[9px] uppercase tracking-[0.15em]" style={{ color: '#8b2a2a' }}>
                                                            Unavailable
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* ── Pagination ── */}
                            {totalPages > 1 && (
                                <div className="flex justify-center items-center gap-8 pb-32">
                                    <button
                                        disabled={currentPage <= 1}
                                        onClick={() => dispatch(setCurrentPage(currentPage - 1))}
                                        className="text-[10px] uppercase tracking-[0.2em] transition-opacity cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                        style={{ color: '#1b1c1a' }}
                                    >
                                        ← Previous
                                    </button>
                                    <span className="text-[10px] uppercase tracking-[0.2em]" style={{ color: '#7A6E63' }}>
                                        Page {currentPage} of {totalPages}
                                    </span>
                                    <button
                                        disabled={currentPage >= totalPages}
                                        onClick={() => dispatch(setCurrentPage(currentPage + 1))}
                                        className="text-[10px] uppercase tracking-[0.2em] transition-opacity cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                        style={{ color: '#1b1c1a' }}
                                    >
                                        Next →
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="pb-32">
                            <EmptyState
                                icon="hanger"
                                title={searchTerm ? "No matching pieces found." : "No pieces available."}
                                description={searchTerm ? `No results found for "${searchTerm}". Try a different search keyword.` : "We are currently preparing our next collection. Please check back later."}
                                action={searchTerm ? { label: "Reset Search", to: "#" } : null}
                            />
                        </div>
                    )}
                </div>

                {/* ── Footer ── */}
                <footer className="border-t py-12 text-center" style={{ borderColor: '#e4e2df' }}>
                    <span
                        className="text-[10px] uppercase tracking-[0.35em]"
                        style={{ fontFamily: "'Cormorant Garamond', serif", color: '#C9A96E' }}
                    >
                        Snitch. © {new Date().getFullYear()}
                    </span>
                </footer>
            </div>
        </>
    );
};

export default Home;