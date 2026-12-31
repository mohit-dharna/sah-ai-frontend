import { configureStore } from "@reduxjs/toolkit";
import { complaintFormReducer } from "@/features/complaint-chat/complaintFormSlice";
import {
  authBaseApi,
  baseApi,
  complaintsBaseApi,
} from "@/store/api/baseApi";

export function makeStore() {
  return configureStore({
    reducer: {
      complaintForm: complaintFormReducer,
      [baseApi.reducerPath]: baseApi.reducer,
      [authBaseApi.reducerPath]: authBaseApi.reducer,
      [complaintsBaseApi.reducerPath]: complaintsBaseApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(
        baseApi.middleware,
        authBaseApi.middleware,
        complaintsBaseApi.middleware,
      ),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
