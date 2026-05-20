// Serviço centralizado de comunicação com o backend.
// Encapsula os métodos HTTP (GET, POST, PUT, DELETE) com autenticação JWT automática.

// URL base da API do servidor Express
const API_BASE_URL = "http://localhost:8000/api";

// Interface genérica para respostas da API — contém os dados ou uma mensagem de erro
interface ApiResponse<T> {
  data?: T;
  error?: string;
}

// Cliente da API — objeto com métodos reutilizáveis para cada tipo de pedido HTTP
const apiClient = {
  // Faz um pedido GET autenticado para o endpoint indicado
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      // Obtém o token JWT guardado no localStorage para autenticar o pedido
      const token = localStorage.getItem("token");
      console.log(`[apiClient] GET ${endpoint} - Token: ${token}`);
      const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          // Inclui o header Authorization apenas se houver token
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        // Tenta extrair a mensagem de erro da resposta do servidor
        const errorText = await response.text();
        let errorMessage = "Request failed";
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorData.message || errorText;
        } catch {
          errorMessage = errorText || "Request failed";
        }
        console.log(`[apiClient] GET ${endpoint} - Erro: ${errorMessage}`);
        return { error: errorMessage };
      }

      const data: T = await response.json();
      return { data };
    } catch (error) {
      // Erro de rede ou outro erro inesperado
      console.log(`[apiClient] GET ${endpoint} - Erro inesperado: ${error}`);
      return {
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },

  // Faz um pedido POST autenticado. Suporta JSON ou FormData (para uploads)
  async post<T>(
    endpoint: string,
    body: any,
    isFormData: boolean = false // se true, envia como multipart/form-data (ex: imagens)
  ): Promise<ApiResponse<T>> {
    try {
      const token = localStorage.getItem("token");
      console.log(`[apiClient] POST ${endpoint} - Token: ${token}`);
      console.log(`[apiClient] POST ${endpoint} - Body:`, body);

      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      // Não definir Content-Type para FormData — o browser faz automaticamente
      if (!isFormData) {
        headers["Content-Type"] = "application/json";
      }

      const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
        method: "POST",
        headers,
        body: isFormData ? body : JSON.stringify(body),
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = "Request failed";
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorData.message || errorText;
        } catch {
          errorMessage = errorText || "Request failed";
        }
        console.log(`[apiClient] POST ${endpoint} - Erro: ${errorMessage}`);
        return { error: errorMessage };
      }

      const data: T = await response.json();
      return { data };
    } catch (error) {
      console.log(`[apiClient] POST ${endpoint} - Erro inesperado: ${error}`);
      return {
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },

  // Faz um pedido PUT autenticado para atualizar um recurso existente
  async put<T>(
    endpoint: string,
    body: any,
    isFormData: boolean = false
  ): Promise<ApiResponse<T>> {
    try {
      const token = localStorage.getItem("token");
      console.log(`[apiClient] PUT ${endpoint} - Token: ${token}`);
      console.log(`[apiClient] PUT ${endpoint} - Body:`, body);

      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      if (!isFormData) {
        headers["Content-Type"] = "application/json";
      }

      const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
        method: "PUT",
        headers,
        body: isFormData ? body : JSON.stringify(body),
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = "Request failed";
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorData.message || errorText;
        } catch {
          errorMessage = errorText || "Request failed";
        }
        console.log(`[apiClient] PUT ${endpoint} - Erro: ${errorMessage}`);
        return { error: errorMessage };
      }

      const data: T = await response.json();
      return { data };
    } catch (error) {
      console.log(`[apiClient] PUT ${endpoint} - Erro inesperado: ${error}`);
      return {
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },

  // Faz um pedido DELETE autenticado para remover um recurso
  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      const token = localStorage.getItem("token");
      console.log(`[apiClient] DELETE ${endpoint} - Token: ${token}`);
      const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = "Request failed";
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorData.message || errorText;
        } catch {
          errorMessage = errorText || "Request failed";
        }
        console.log(`[apiClient] DELETE ${endpoint} - Erro: ${errorMessage}`);
        return { error: errorMessage };
      }

      const data: T = await response.json();
      return { data };
    } catch (error) {
      console.log(`[apiClient] DELETE ${endpoint} - Erro inesperado: ${error}`);
      return {
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
};

export default apiClient;
