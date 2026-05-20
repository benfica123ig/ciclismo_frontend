// Componente genérico de conteúdo exploratório (placeholder).
// Utilizado como base para páginas de exploração de conteúdo.
import React from "react";
import "./ExploreContainer.css";

// Props aceites pelo componente
interface ContainerProps {
  name: string; // nome/título do conteúdo a mostrar
}

const ExploreContainer: React.FC<ContainerProps> = ({ name }) => {
  return (
    <div id="container">
      <strong>{name}</strong>
      <p>Explore the app content.</p>
    </div>
  );
};

export default ExploreContainer;
