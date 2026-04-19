import "./globals.css";

export const metadata = {
  title: "CosmoQuiz — Aprende jugando en el espacio",
  description:
    "Juego de preguntas estilo Kahoot! con temática espacial pensado para niños. Aprende mientras viajas por la galaxia.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0325",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased">
        <div className="stars-layer" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
