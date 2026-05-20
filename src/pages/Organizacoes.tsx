// Página de Organizações.
// Permite listar, criar e gerir organizações associadas ao ciclismo.
import React, { useState, useEffect } from "react";
import {
  IonPage,
  IonContent,
  IonButton,
  IonModal,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonFooter,
} from "@ionic/react";
import { useHistory } from "react-router-dom";
import Toolbar from "../components/Toolbar";
import "./Organizacoes.css";

// Interface da estrutura de uma organização
interface Organizacao {
  _id: string;
  nome: string;
  descricao: string;
  diretor: string;
  n_contacto: string;
  inscricoes: boolean;
  img?: string;
}

const Organizacoes: React.FC = () => {
  const [role, setRole] = useState<string | null>(null);
  const [organizacoes, setOrganizacoes] = useState<Organizacao[]>([]);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [dadosEditados, setDadosEditados] = useState<Partial<Organizacao>>({});
  const [showModal, setShowModal] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const history = useHistory();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      try {
        const base64Url = token.split(".")[1];
        const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const decoded = JSON.parse(atob(base64));
        setRole(decoded.role);
        console.log("Decoded role:", decoded.role);
      } catch (error) {
        console.error("Erro ao decodificar token:", error);
      }
    } else {
      console.log("No token found in localStorage");
    }

    const fetchOrganizacoes = async () => {
      try {
        const response = await fetch("http://localhost:8000/organizacoes");
        const data = await response.json();
        if (Array.isArray(data)) {
          setOrganizacoes(data);
        } else {
          setOrganizacoes([]);
        }
      } catch (error) {
        console.error("Erro ao buscar organizações:", error);
        setError("Não foi possível carregar as organizações.");
      }
    };

    fetchOrganizacoes();
  }, []);

  const handleEdit = (id: string, organizacao: Organizacao) => {
    setEditandoId(id);
    setDadosEditados({ ...organizacao });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = window.confirm(
      "Tem certeza que deseja excluir esta organização?"
    );
    if (confirmDelete) {
      try {
        const response = await fetch(
          `http://localhost:8000/organizacoes/${id}`,
          {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (response.ok) {
          setOrganizacoes((prevOrganizacoes) =>
            prevOrganizacoes.filter((org) => org._id !== id)
          );
          alert("Organização excluída com sucesso!");
        } else {
          const errorData = await response.json();
          setError(errorData.error || "Erro ao excluir organização.");
        }
      } catch (error) {
        console.error("Erro ao excluir organização:", error);
        setError("Erro ao excluir organização.");
      }
    }
  };

  const handleChange = (field: keyof Organizacao, value: string | boolean) => {
    setDadosEditados((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (editandoId) {
      try {
        const form = new FormData();
        form.append("nome", dadosEditados.nome || "");
        form.append("descricao", dadosEditados.descricao || "");
        form.append("diretor", dadosEditados.diretor || "");
        form.append("n_contacto", dadosEditados.n_contacto || "");
        form.append("inscricoes", String(dadosEditados.inscricoes || false));

        const response = await fetch(
          `http://localhost:8000/organizacoes/edit/${editandoId}`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
            body: form,
          }
        );

        if (response.ok) {
          alert("Organização atualizada com sucesso!");
          setShowModal(false);
          const updatedData = await fetch(
            "http://localhost:8000/organizacoes"
          ).then((res) => res.json());
          setOrganizacoes(updatedData);
        } else {
          const err = await response.json();
          setError("Erro ao atualizar organização: " + err.message);
        }
      } catch (err) {
        console.error("Erro ao atualizar:", err);
        setError("Erro ao atualizar organização.");
      }
    }
  };

  const podeAdicionar = role === "admin" || role === "gestor_organizacoes";
  console.log("podeAdicionar:", podeAdicionar);

  return (
    <IonPage>
      <Toolbar title="Lista de Organizações" />{" "}
      {/* Substituir o IonHeader pelo Toolbar */}
      <IonContent>
        {error && <p className="error-message">{error}</p>}
        {podeAdicionar && (
          <IonButton
            expand="block"
            onClick={() => history.push("/insertorganizacoes")}
          >
            Adicionar Nova Organização
          </IonButton>
        )}
        <IonList>
          {organizacoes.length === 0 ? (
            <IonItem>
              <IonLabel className="error-message">
                Nenhuma organização encontrada.
              </IonLabel>
            </IonItem>
          ) : (
            organizacoes.map((organizacao) => (
              <IonItem key={organizacao._id}>
                <IonLabel>
                  <h2>{organizacao.nome}</h2>
                  <p>{organizacao.descricao}</p>
                  <p>
                    <strong>Diretor:</strong> {organizacao.diretor}
                  </p>
                </IonLabel>
                <IonButton
                  color="primary"
                  onClick={() => handleEdit(organizacao._id, organizacao)}
                  slot="end"
                >
                  Editar
                </IonButton>
                <IonButton
                  color="danger"
                  onClick={() => handleDelete(organizacao._id)}
                  slot="end"
                >
                  Excluir
                </IonButton>
              </IonItem>
            ))
          )}
        </IonList>

        <IonModal isOpen={showModal} onDidDismiss={() => setShowModal(false)}>
          <Toolbar title="Editar Organização" showBackButton={true} />{" "}
          {/* Usar Toolbar no modal */}
          <IonContent>
            <IonItem>
              <IonLabel position="stacked">Nome</IonLabel>
              <IonInput
                value={dadosEditados.nome}
                onIonChange={(e) => handleChange("nome", e.detail.value!)}
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Descrição</IonLabel>
              <IonInput
                value={dadosEditados.descricao}
                onIonChange={(e) => handleChange("descricao", e.detail.value!)}
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Diretor</IonLabel>
              <IonInput
                value={dadosEditados.diretor}
                onIonChange={(e) => handleChange("diretor", e.detail.value!)}
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Contato</IonLabel>
              <IonInput
                value={dadosEditados.n_contacto}
                onIonChange={(e) => handleChange("n_contacto", e.detail.value!)}
              />
            </IonItem>
            <IonItem>
              <IonLabel position="stacked">Status de Inscrição</IonLabel>
              <IonInput
                type="text"
                value={
                  dadosEditados.inscricoes
                    ? "Inscrições abertas"
                    : "Inscrições fechadas"
                }
                readonly
              />
            </IonItem>
          </IonContent>
          <IonFooter>
            <IonButton expand="full" onClick={handleSave}>
              Salvar
            </IonButton>
            <IonButton
              expand="full"
              color="light"
              onClick={() => setShowModal(false)}
            >
              Cancelar
            </IonButton>
          </IonFooter>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default Organizacoes;
