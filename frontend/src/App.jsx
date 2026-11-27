import React from "react";
import { Route, Routes } from "react-router-dom";

import { Home }              from "./pages/Home";
import { About }             from "./pages/About";
import { GenerateImg }       from "./pages/GenerateImg";
import { GenerateAnimation } from "./pages/GenerateAnimation";
import { CartoonStory }      from "./pages/CartoonStory";
import { GenerateAD }        from "./pages/GenerateAD";
import { TransformPhoto }    from "./pages/TransformPhoto";
import { YouTubeStudio }     from "./pages/YouTubeStudio";
import { Login }             from "./pages/Login";
import { Register }          from "./pages/Register";
import Error                 from "./pages/Error";
import { Navbar }            from "./components/Navbar";
import { Footer }            from "./components/Footer";
import { AuthProvider }      from "./contexts/AuthContext";

export default function App() {
  return (
    <AuthProvider>
      <Navbar />
      <main>
        <Routes>
          <Route path="/"                  element={<Home />}              />
          <Route path="/about"             element={<About />}             />
          <Route path="/cartoon-studio"    element={<CartoonStory />}      />
          <Route path="/ad-maker"          element={<GenerateAD />}        />
          <Route path="/time-travel"       element={<TransformPhoto />}    />
          <Route path="/generate-image"    element={<GenerateImg />}       />
          <Route path="/generate-animation" element={<GenerateAnimation />} />
          <Route path="/youtube-studio"    element={<YouTubeStudio />}     />
          <Route path="/login"             element={<Login />}             />
          <Route path="/register"          element={<Register />}          />
          <Route path="*"                  element={<Error />}             />
        </Routes>
      </main>
      <Footer />
    </AuthProvider>
  );
}
