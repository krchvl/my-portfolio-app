import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';
import { accountReducer } from '@/entities/account';
import { assetReducer } from '@/entities/asset';
import { operationReducer } from '@/entities/operation';

export const store = configureStore({
  reducer: {
    account: accountReducer,
    asset: assetReducer,
    operation: operationReducer,
  },
});

type RootState = ReturnType<typeof store.getState>;
type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
