import { Route, Routes } from "react-router-dom";
import Layout from "./components/navigation/Layout";
import ExercisePage from "./pages/ExercisePage";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/historia/:id" element={<ExercisePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
