import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createContext } from 'react'

import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import axios from 'axios'
export const ShopContext = createContext();

const ShopContextProvider = ({children}) => {
    const[search,setSearch]=useState('')
    const[showSearch,setShowSearch]=useState(false)
    const[cartItems,setCartItems]=useState({})
    const[cartNotification,setCartNotification]=useState(null)
    
    const currency='₹';
    const delivery_fee=400;
    const backend_Url = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000').trim().replace(/\/+$/, '');


    
    const navigate=useNavigate()
    const [products,setProducts]=useState([])
    const[token,setToken]=useState(localStorage.getItem('token'))
    const placingOrder = useRef(false)

    const dismissCartNotification = useCallback(() => {
        setCartNotification(null);
    }, []);
  
    const addToCart=async(itemId,size,quantity=1)=>{
        if(!size){
            toast.error('Select Product Size')
            return false;
        }
        const qty = Math.max(1, Number(quantity) || 1);
        let cartData=structuredClone(cartItems)
        if (typeof cartData[itemId] !== "object" || cartData[itemId] === null) {
            cartData[itemId] = {};
        }
        if(cartData[itemId][size]){
            cartData[itemId][size]+=qty
        }
        else{
            cartData[itemId][size]=qty
        }
        setCartItems(cartData)

        let totalCount = 0;
        for (const id in cartData) {
            for (const s in cartData[id]) {
                if (cartData[id][s] > 0) totalCount += cartData[id][s];
            }
        }
        const product = products.find((p) => p._id === itemId) || { _id: itemId };
        setCartNotification({
            id: Date.now(),
            product,
            size,
            quantityAdded: qty,
            cartCount: totalCount
        });

        if(token){
          try {
            for (let i = 0; i < qty; i += 1) {
              await axios.post(backend_Url+'/api/cart/add', {itemId,size},{headers:{token}})
            }
          } catch (error) {
            console.log(error)
            toast.error(error.message)
          }
        }
        return true;
    }

   const getCartCount=()=>{
        let totalCount=0
        for(const items in cartItems){
            for(const item in cartItems[items]){
                try{
                    if(cartItems[items][item]>0){
                        totalCount+=cartItems[items][item]
                    }
                }catch(error){
                    console.log(error)
                }
            }
        }
        return totalCount
    }


const updateQuantity = async (itemId, size, quantity) => {
    let cartData = structuredClone(cartItems);

    if (!cartData[itemId]) {
        cartData[itemId] = {};
    }

    cartData[itemId][size] = quantity;

    setCartItems(cartData);

    if (token) {
        try {
            const response = await axios.post(
                backend_Url + "/api/cart/update",
                { itemId, size, quantity },
                { headers: { token } }
            );

            if (response.data.success) {
                console.log("Cart updated successfully");
            } else {
                toast.error(response.data.message || "Failed to update cart");
            }
        } catch (error) {
            console.error("Cart Update Error:", error);
            toast.error(error.response?.data?.message || "Failed to update cart");
        }
    }
};


const placeOrder = async (orderData) => {
    if (!token || placingOrder.current) {
        return;
    }
    placingOrder.current = true;
    try {
        const response = await axios.post(backend_Url + '/api/order/place', orderData, { headers: { token } });
        if (response.data.success) {
            setCartItems({});
            toast.success('Order Placed Successfully');
            navigate('/orders', {
                state: {
                    justPlaced: true,
                    orderId: response.data.orderId || null,
                    order: response.data.order || null,
                },
            });
        } else {
            toast.error(response.data.message || 'Failed to place order');
        }
    } catch (error) {
        console.error('Error placing order:', error);
        toast.error(error.response?.data?.message || error.message || 'Failed to place order');
    } finally {
        placingOrder.current = false;
    }
}

const getCartAmount = () => {
    if (!products || products.length === 0) return 0;
    let totalAmount = 0;

  for (const itemId in cartItems) {

    const productEntry = products.find((p) => p._id === itemId);

    if (!productEntry) {
      console.warn("Product not found for ID:", itemId);
        const response = { ...cartItems };
      delete response[itemId];
      setCartItems(response);
      continue; // skip to next item
    }

    for (const size in cartItems[itemId]) {
      const quantity = cartItems[itemId][size];
      if (quantity > 0) {
        totalAmount += productEntry.price * quantity;
      }
    }
  }

  return totalAmount;
};

const loadCartData = async (token) => {
    const response = await axios.post(backend_Url+'/api/cart/get',{},{headers:{token}})
    setCartItems(response.data.cartData)
}

useEffect(() => {
  if (products.length === 0) return;

  const cleanedCart = { ...cartItems };
  let modified = false;

  for (const itemId in cartItems) {
    const exists = products.some((p) => p._id === itemId);
    if (!exists) {
      delete cleanedCart[itemId];
      modified = true;
    }
  }

  if (modified) {
    setCartItems(cleanedCart);
  }
}, [products]);

console.log("🚀 Component mounted");
    const getProductsData = async () => {
      try {
        console.log("Fetching products from:", backend_Url + "/api/product/list");
        const response = await axios.get(backend_Url + "/api/product/list");
        console.log("Backend response received:", response.data.data);
        
        if(response.data.success){
            console.log("Setting products:", response.data.data);
            setProducts(response.data.data)
            console.log("Image field for first product:", response.data.data[0].image);
            console.log(
              "Size field for first product:",
              response.data.data[0].size
            );


        }
        else{
            console.error("Backend responded with an error:", response.data.message);
            toast.error(response.data.message)
        }
      } catch (error) {
        console.error("Error fetching products:", error);
        toast.error(error.message)
      }
    };

    const getUserCart=async(token)=>{
        try {
            const response=await axios.post(backend_Url+'/api/cart/get',{},{headers:{token}})
            if(response.data.success){
                setCartItems(response.data.cartData)
            } else {
                console.log('Failed to get cart data:', response.data.message)
            }
        } catch (error) {
            console.log(error);
            toast.error(error.response?.data?.message || error.message || 'Failed to load cart data');

        }

    }

     useEffect(()=>{
        console.log("🔥 Calling getProductsData...");
        getProductsData()
    },[])
    
    useEffect(()=>{
        async function loadData(){
            if(localStorage.getItem('token')){
                setToken(localStorage.getItem('token'))
                await loadCartData(localStorage.getItem('token'))
            }
        }
        loadData();
    },[])

    const value={
        products,currency,delivery_fee,search,setSearch,
        showSearch,setShowSearch,cartItems,addToCart,
        getCartCount,updateQuantity,getCartAmount,navigate,backend_Url,token,setToken,setCartItems,placeOrder,
        cartNotification,dismissCartNotification
    }
    return(
  
        <ShopContext.Provider value={value}>
            {children}
        </ShopContext.Provider>
    )
    
}

export { ShopContextProvider };
