import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router";

import Session from "./components/session";
import Layout from "./components/layout";
import Home from "./components/home";

import './App.scss';
import DataProvider from "./providers/data";
import SessionProvider from "./providers/session";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <DataProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />} >
            <Route path="/" element={<Home />} />
            <Route element={<SessionProvider />}>
              <Route path="/session" element={<Session />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </DataProvider>
  </React.StrictMode>,
);
