import { createSlice } from "@reduxjs/toolkit";


const productSlice = createSlice({
    name: "product",
    initialState: {
        sellerProducts: [],
        products: [],
        searchQuery: '',
        totalProducts: 0,
        currentPage: 1,
    },
    reducers: {
        setSellerProducts: (state, action) => {
            state.sellerProducts = action.payload
        },
        setProducts: (state, action) => {
            state.products = action.payload
        },
        setSearchQuery: (state, action) => {
            state.searchQuery = action.payload
        },
        setTotalProducts: (state, action) => {
            state.totalProducts = action.payload
        },
        setCurrentPage: (state, action) => {
            state.currentPage = action.payload
        },
    }
})


export const { setSellerProducts, setProducts, setSearchQuery, setTotalProducts, setCurrentPage } = productSlice.actions
export default productSlice.reducer