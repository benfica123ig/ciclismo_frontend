// Página de inserção de Provas (apenas admin).
// Permite criar uma nova prova com data e ilha, gerando automaticamente o mês/ano.
import React, { useState } from "react";
import {
  IonPage,
  IonContent,
  IonInput,
  IonItem,
  IonLabel,
  IonButton,
} from "@ionic/react";
import axios from "axios";
import Toolbar from "../components/Toolbar";
import { useHistory } from "react-router-dom";

const InsertProva: React.FC = () => {
  const history = useHistory();
  // Estado do formulário com os campos da prova
  const [formData, setFormData] = useState({
    data: "",
    ilha: "",
  });

  // Atualiza um campo do formulário pelo nome
  const handleChange = (name: string, value: any) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // Valida os dados e envia o pedido de criação da prova ao servidor
  const handleSubmit = async () => {
    const { data, ilha } = formData;

    if (!data || !ilha) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    try {
      const parsedDate = new Date(data);
      if (Number.isNaN(parsedDate.getTime())) {
        alert("Data inválida.");
        return;
      }

      // Formata a data para o formato MM/YYYY exibido na listagem de provas
      const mesAno = `${String(parsedDate.getMonth() + 1).padStart(2, "0")}/${parsedDate.getFullYear()}`;

      const token = localStorage.getItem("token");
      const response = await axios.post(
        "http://localhost:8000/api/provas",
        {
          titulo: "N/A",
          data: parsedDate.toISOString(),
          mesAno,
          clube: "N/A",
          descricao: "N/A",
          ilha,
        },
        {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      console.log("Prova de ciclismo inserida com sucesso:", response.data);
      alert("Prova de ciclismo inserida com sucesso!");
      history.push("/provas");
    } catch (error) {
      console.error("Erro ao inserir prova de ciclismo:", error);
      alert("Erro ao inserir prova de ciclismo!");
    }
  };

  return (
    <IonPage>
      <Toolbar title="Inserir Prova de Ciclismo" showBackButton={true} />
      <IonContent className="ion-padding">
        <IonItem>
          <IonLabel position="floating">Data</IonLabel>
          <IonInput
            type="date"
            value={formData.data}
            onIonChange={(e) => handleChange("data", e.detail.value!)}
          />
        </IonItem>
        <IonItem>
          <IonLabel position="floating">Ilha</IonLabel>
          <IonInput
            value={formData.ilha}
            onIonChange={(e) => handleChange("ilha", e.detail.value!)}
          />
        </IonItem>
        <IonButton expand="block" onClick={handleSubmit}>
          Submeter
        </IonButton>
      </IonContent>
    </IonPage>
  );
};

export default InsertProva;
