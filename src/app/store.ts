import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
    persistStore,
    persistReducer,
    FLUSH,
    REHYDRATE,
    PAUSE,
    PERSIST,
    PURGE,
    REGISTER,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';

// Reducers are imported from the slice files (not feature indexes) so the store never pulls in
// feature pages/components; this is the one allowed deep import into features.
import { mapViewReducer } from '@/features/location/mapViewSlice';
import { searchPageReducer } from '@/features/restaurants/searchSlice';
import { deliveryLocationReducer } from '@/features/location/deliveryLocationSlice';
import { editLocationReducer } from '@/features/location/editLocationSlice';
import { cartReducer } from '@/features/cart/cartSlice';

//Redux persist config
const persistConfig = {
    key: 'pixelfoodStateRoot',
    storage,
    whitelist: ['map', 'profile', 'cart'],
};

export const rootReducer = combineReducers({
    map: mapViewReducer,
    searchPage: searchPageReducer,
    profile: deliveryLocationReducer,
    location: editLocationReducer,
    cart: cartReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
            },
        }),
});

export const persistor = persistStore(store);

//export const useAppDispatch: () => typeof store.dispatch = useDispatch;
//export const useAppSelector: TypedUseSelectorHook<ReturnType<typeof store.getState>> = useSelector;
export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
