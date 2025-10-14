import { useState } from "react";

interface ProductCreateFormProps {
  onProductCreated: () => void; // renomeado para combinar com o pai
}

export default function ProductCreateForm({ onProductCreated }: ProductCreateFormProps) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState(""); // texto que aceita vírgula/ponto
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const changeNameHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
  };

  const changePriceHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPrice(event.target.value);
  };

  const parsePriceToThousand = (txt: string): number | null => {
    const clean = txt.replace(/\s/g, "");
    const normalized = clean.replace(",", ".").replace(/[^0-9.]/g, "");
    if (!normalized) return null;
    const n = Number(normalized);
    if (Number.isNaN(n)) return null;
    return Math.round(n * 1000);
  };

  const onCreateHandler = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    const price_times_thousand = parsePriceToThousand(price);
    if (!name.trim() || price_times_thousand === null) {
      setErrorMsg("Preencha corretamente o nome e o preço do produto.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          price_times_thousand,
        }),
      });

      if (!res.ok) {
        setErrorMsg("Erro ao cadastrar produto.");
        return;
      }

      // ✅ Resetar campos e avisar o componente pai para atualizar a lista
      setName("");
      setPrice("");
      onProductCreated(); // agora chama corretamente o callback do pai

    } catch (err) {
      console.error(err);
      setErrorMsg("Erro de conexão com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="col-12 col-lg-4">
      <div className="card border-0 shadow-sm rounded-4 h-100">
        <div className="card-body">
          <h5 className="card-title mb-3">Cadastrar produto</h5>

          {errorMsg && (
            <div className="alert alert-danger py-2">{errorMsg}</div>
          )}

          <form onSubmit={onCreateHandler} className="vstack gap-3">
            <div>
              <label htmlFor="prodName" className="form-label">Nome</label>
              <input
                id="prodName"
                className="form-control"
                placeholder="Ex.: Teclado Mecânico"
                value={name}
                onChange={changeNameHandler}
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="prodPrice" className="form-label">Preço</label>
              <div className="input-group">
                <span className="input-group-text">R$</span>
                <input
                  id="prodPrice"
                  className="form-control"
                  placeholder="Ex.: 199,90"
                  value={price}
                  onChange={changePriceHandler}
                  disabled={loading}
                />
              </div>
              <div className="form-text">
                Aceita vírgula ou ponto. Ex.: 199,90
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              <i className="fa-solid fa-plus me-2" aria-hidden="true"></i>
              {loading ? "Cadastrando..." : "Cadastrar"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
