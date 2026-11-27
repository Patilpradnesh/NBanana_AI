import React from "react";
import { Route, Routes, Navigate } from "react-router-dom";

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
import { ProtectedRoute }    from "./components/ProtectedRoute";

export default function App() {
  return (
    <AuthProvider>
      <Navbar />
      <main>
        <Routes>
          <Route path="/"                  element={<Home />}              />
          <Route path="/about"             element={<About />}             />
          <Route path="/cartoon-studio"    element={<ProtectedRoute><CartoonStory /></ProtectedRoute>}      />
          <Route path="/ad-maker"          element={<ProtectedRoute><GenerateAD /></ProtectedRoute>}        />
          <Route path="/time-travel"       element={<ProtectedRoute><TransformPhoto /></ProtectedRoute>}    />
          <Route path="/generate-image"    element={<ProtectedRoute><GenerateImg /></ProtectedRoute>}       />
          <Route path="/generate-animation" element={<ProtectedRoute><GenerateAnimation /></ProtectedRoute>} />
          <Route path="/youtube-studio"    element={<ProtectedRoute><YouTubeStudio /></ProtectedRoute>}     />
          <Route path="/login"             element={<Login />}             />
          <Route path="/register"          element={<Register />}          />
          <Route path="*"                  element={<Error />}             />
        </Routes>
      </main>
      <Footer />
    </AuthProvider>
  );
}
