import axios from "axios";
import { useState } from "react";

const Homepage = () => {
  const [mazzo, impostaMazzo] = useState(null);
  const [carta, impostaCarta] = useState(null);
  const [scelta, impostaScelta] = useState(null);
  const [sbagliDiFila, impostaSbagliDiFila] = useState(0);
  const [messaggio, impostaMessaggio] = useState("");
  const [resetRichiesto, impostaResetRichiesto] = useState(false);

  function shuffleDeck() {
    axios
      .get("https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=1")
      .then((response) => {
        impostaMazzo(response.data);
        impostaCarta(null);
        impostaScelta(null);
        impostaSbagliDiFila(0);
        impostaMessaggio("Nuovo mazzo creato!");
        impostaResetRichiesto(false);
      })
      .catch((error) => console.error("Errore fetch mazzo:", error));
  }


  function drawCard() {
    if (!mazzo || !scelta) {
      impostaMessaggio("Devi prima scegliere Rosso o Nero!");
      return;
    }

    axios
      .get(`https://deckofcardsapi.com/api/deck/${mazzo.deck_id}/draw/?count=1`)
      .then((response) => {
        if (response.data.success && response.data.cards.length > 0) {
          const cartaPescata = response.data.cards[0];
          impostaCarta(cartaPescata);

          const semiRossi = ["HEARTS", "DIAMONDS"];
          const coloreCarta = semiRossi.includes(cartaPescata.suit)
            ? "ROSSO"
            : "NERO";

          if (coloreCarta === scelta) {
            impostaMessaggio("Hai indovinato! Passa al prossimo giocatore.");
            impostaSbagliDiFila(0);
            impostaScelta(null);
          } else {
            const nuoviSbagli = sbagliDiFila + 1;
            impostaSbagliDiFila(nuoviSbagli);

            if (nuoviSbagli >= 2) {
              impostaMessaggio(
                "Hai sbagliato due volte di fila! Devi bere! Poi clicca 'Reset Mazzo' per continuare."
              );
              impostaResetRichiesto(true);
              impostaScelta(null);
            } else {
              impostaMessaggio(
                "Sbagliato! Puoi scegliere di nuovo Rosso o Nero e riprovare."
              );
              impostaScelta(null);
            }
          }
        }
      })
      .catch((error) => console.error("Errore draw card:", error));
  }

  function resetMazzo() {
    shuffleDeck();
  }

  return (
    <div className="container">
      <div className="card-container">
        <div className="spiegazione">
          <div className="spiegazione-container">
            <h2><span className="black">Black</span> or <span className="red">Red</span></h2>
            <p>
              Il gioco è molto autoesplicativo, funziona così: un mazzo di carte
              viene generato. Si pesca una carta alla volta, prima di aver
              pescato si sceglie se la carta è Rossa o Nera. Se si sbaglia per
              due volte di fila, si beve e tocca alla persona dopo.
            </p>
          </div>
        </div>

        <div className="shuffle">
          <div className="shuffle-inside">
            <button onClick={shuffleDeck}>Mescola Mazzo</button>
            {mazzo && (
              <>
                <img
                  src="https://deckofcardsapi.com/static/img/back.png"
                  alt="carta-sfondo"
                />
                <p>Carte rimanenti: {mazzo.remaining}</p>
              </>
            )}
          </div>

          {mazzo && (
            <>
              <div className="shuffle-inside">
                <button
                  onClick={() => impostaScelta("ROSSO")}
                  disabled={!!scelta || resetRichiesto}
                >
                  Rosso
                </button>
                <button
                  onClick={() => impostaScelta("NERO")}
                  disabled={!!scelta || resetRichiesto}
                >
                  Nero
                </button>
              </div>

              <button
                onClick={drawCard}
                disabled={!scelta || resetRichiesto}
              >
                Pesca Carta
              </button>

              <div className="shuffle-inside">
                {carta && (
                  <div>
                    <p>{messaggio}</p>
                    <img
                      src={carta.image}
                      alt={`${carta.value} di ${carta.suit}`}
                    />
                  </div>
                )}
              </div>

              {resetRichiesto && (
                <div className="shuffle-inside">
                  <button onClick={resetMazzo}>Reset Mazzo</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Homepage;

