import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
// Type-only: features use these hooks without importing the store (and its reducers) at runtime.
import type { AppDispatch, RootState } from './store';

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
