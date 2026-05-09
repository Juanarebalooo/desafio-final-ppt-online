const API_BASE_URL = window.location.origin;
import { rtdbCl, dbFirestore } from "../server/rtdb";
import { doc, getDoc } from "firebase/firestore";
type plays = "tijera" | "piedra" | "papel";
type PossibleResults = "win" | "lose" | "draw";
type Game = {
  myPlay: plays;
  opponentPlay: plays;
};
const state = {
  data: {
    playerId: "",
    gameroomId: "",
    gameroomLongId: "",
    playerIdInGameroom: "",
    opponentName: "",
    history: [] as Array<Game>,
    currentGame: {
      name: "",
      choice: "",
      opponentChoice: "",
      gameResult: "",
    },
    gameInRealTime: {},
  },
  listeners: [],
  getState() {
    return this.data;
  },
  setState(newState: any) {
    this.data = newState;
    for (const cb of this.listeners) {
      cb();
    }
    console.log("Soy el state y he cambiado", this.data);
  },
  subscribe(callback: (any) => any) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  },
  setName(name: string) {
    const currentState = this.getState();
    currentState.currentGame.name = name;
    this.setState(currentState);
  },
  signUp(callback?) {
    const currentState = this.getState();
    if (currentState.currentGame.name) {
      fetch(API_BASE_URL + "/signup", {
        method: "post",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          nombre: currentState.currentGame.name,
        }),
      }).then(() => {
        console.log("Player creado");
        if (callback) callback();
      });
    } else {
      console.error("No hay name en el state");
    }
  },
  setPlayerId(callback?) {
    const currentState = this.getState();
    if (currentState.currentGame.name) {
      fetch(API_BASE_URL + "/auth", {
        method: "post",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          nombre: currentState.currentGame.name,
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          console.log(data.id);
          currentState.playerId = data.id;
          this.setState(currentState);
          if (callback) callback();
        });
    } else {
      console.error("No hay name en el state");
    }
  },
  createGameroom(callback?) {
    const currentState = this.getState();
    if (currentState.playerId) {
      fetch(API_BASE_URL + "/gamerooms", {
        method: "post",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          playerId: currentState.playerId,
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          console.log(data.id);
          currentState.gameroomId = data.id;
          this.setState(currentState);
          if (callback) callback();
        });
    } else {
      console.error("No hay playerId en el state");
    }
  },
  joinGameroom(callback?) {
    const currentState = this.getState();
    if (currentState.playerId && currentState.gameroomId) {
      fetch(
        API_BASE_URL +
          "/gamerooms/" +
          currentState.gameroomId +
          "?playerId=" +
          currentState.playerId,
      )
        .then((res) => res.json())
        .then((data) => {
          console.log("setKey", data.rtdbGameroomId);
          currentState.gameroomLongId = data.rtdbGameroomId;
          this.setState(currentState);
          if (callback) callback();
        });
    }
  },
  setGameroomKey(callback?) {
    const currentState = this.getState();
    const docRef = doc(dbFirestore, "gamerooms", currentState.gameroomId);
    getDoc(docRef).then((snap) => {
      if (snap.exists()) {
        currentState.gameroomLongId = snap.data().rtdbGameroomId;
        this.setState(currentState);
        if (callback) callback();
      } else {
        console.error("No existe el documento");
      }
    });
  },
  setStatus(value: boolean, player: string) {
    const currentState = this.getState();
    if (currentState.playerId && currentState.gameroomLongId) {
      fetch(
        API_BASE_URL +
          "/status/" +
          currentState.gameroomLongId +
          "?playerId=" +
          player,
        {
          method: "post",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            online: value,
          }),
        },
      )
        .then(() => {
          console.log("Status cambiado");
        })
        .catch((err) => {
          console.error(err);
        });
    } else {
      console.log("Si ves esto es porque hubo un error");
    }
  },
  isStarting(value: boolean, player: string, callback?) {
    const currentState = this.getState();
    if (currentState.playerId && currentState.gameroomLongId) {
      fetch(
        API_BASE_URL +
          "/start/" +
          currentState.gameroomLongId +
          "?playerId=" +
          player,
        {
          method: "post",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            start: value,
          }),
        },
      )
        .then(() => {
          console.log("Valor de Start cambiado");
          if (callback) callback();
        })
        .catch((err) => {
          console.error(err);
        });
    } else {
      console.log("Si ves esto es porque hubo un error");
    }
  },
  listenDatabase() {
    const currentState = this.getState();
    const rtdbRef = rtdbCl.ref(
      `gamerooms/${currentState.gameroomLongId}/currentGame`,
    );
    rtdbRef.on("value", (snap) => {
      const value = snap.val();
      currentState.gameInRealTime = value;
      this.setState(currentState);
    });
  },
  checkGameroomCapacity() {
    const currentState = this.getState();
    const rtdbRef = rtdbCl.ref(
      `gamerooms/${currentState.gameroomLongId}/currentGame`,
    );

    return rtdbRef.once("value").then((snap) => {
      const value = snap.val();
      if (value) {
        const playerIdsInRoom = Object.keys(value);
        const isPlayerInRoom = playerIdsInRoom.some((key) =>
          key.includes(currentState.playerId),
        );

        const playerCount = playerIdsInRoom.length;
        if (playerCount < 2) {
          return {
            canJoin: true,
            role:
              playerCount === 0
                ? `playerOneId_${currentState.playerId}`
                : `playerTwoId_${currentState.playerId}`,
          };
        } else {
          if (isPlayerInRoom) {
            const role = playerIdsInRoom.find((key) =>
              key.includes(currentState.playerId),
            );
            return { canJoin: true, role };
          } else {
            return { canJoin: false, role: null };
          }
        }
      } else {
        console.log("Hubo un error y value es null o undefined");
        return { canJoin: false, role: null };
      }
    });
  },
  setPlayerIdInGameroom(playerIdInGameroom) {
    const currentState = this.getState();
    currentState.playerIdInGameroom = playerIdInGameroom;
    this.setState(currentState);
  },
  setOpponentIdInGameroom(opponentName) {
    const currentState = this.getState();
    currentState.opponentName = opponentName;
    this.setState(currentState);
  },
  setChoice(choice: plays, callback?) {
    const currentState = this.getState();
    currentState.currentGame.choice = choice;
    // this.setState(currentState);
    console.log("Elección local", choice);

    if (callback) callback();
  },
  setChoiceInRtdb(choice: plays, player: string, callback?) {
    const currentState = this.getState();
    if (currentState.currentGame.choice) {
      fetch(
        API_BASE_URL +
          "/choice/" +
          currentState.gameroomLongId +
          "?playerId=" +
          player,
        {
          method: "post",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            choice,
          }),
        },
      )
        .then(() => {
          console.log("Elección aceptada");
          if (callback) callback();
        })
        .catch((err) => {
          console.error(err);
        });
    } else {
      console.log();
      ("Si ves esto es porque hubo un error");
    }
  },
  setOpponentChoice(choice: plays, callback?) {
    const currentState = this.getState();
    currentState.currentGame.opponentChoice = choice;
    if (callback) callback();
  },
  setResults(result: PossibleResults) {
    const currentState = this.getState();
    currentState.currentGame.gameResult = result;
  },
  whoWins(myplay: plays, opponentPlay: plays) {
    const currentState = this.getState();
    const currentGame: Game = { myPlay: myplay, opponentPlay: opponentPlay };
    if (myplay === "tijera" && opponentPlay === "papel") {
      this.setResults("win");
      currentState.history.push(currentGame);
      localStorage.setItem(
        "gameroom_" + currentState.gameroomId,
        JSON.stringify(currentState.history),
      );
    } else if (myplay === "piedra" && opponentPlay === "tijera") {
      this.setResults("win");
      currentState.history.push(currentGame);
      localStorage.setItem(
        "gameroom_" + currentState.gameroomId,
        JSON.stringify(currentState.history),
      );
    } else if (myplay === "papel" && opponentPlay === "piedra") {
      this.setResults("win");
      currentState.history.push(currentGame);
      localStorage.setItem(
        "gameroom_" + currentState.gameroomId,
        JSON.stringify(currentState.history),
      );
    } else if (myplay === opponentPlay) {
      this.setResults("draw");
    } else if (myplay === "tijera" && opponentPlay === "piedra") {
      this.setResults("lose");
      currentState.history.push(currentGame);
      localStorage.setItem(
        "gameroom_" + currentState.gameroomId,
        JSON.stringify(currentState.history),
      );
    } else if (myplay === "piedra" && opponentPlay === "papel") {
      this.setResults("lose");
      currentState.history.push(currentGame);
      localStorage.setItem(
        "gameroom_" + currentState.gameroomId,
        JSON.stringify(currentState.history),
      );
    } else if (myplay === "papel" && opponentPlay === "tijera") {
      this.setResults("lose");
      currentState.history.push(currentGame);
      localStorage.setItem(
        "gameroom_" + currentState.gameroomId,
        JSON.stringify(currentState.history),
      );
    }
  },
  calculateScore() {
    const currentState = this.getState();
    let playerScore = 0;
    let opponentScore = 0;
    currentState.history.forEach((game) => {
      const playerWins =
        (game.myPlay === "tijera" && game.opponentPlay === "papel") ||
        (game.myPlay === "piedra" && game.opponentPlay === "tijera") ||
        (game.myPlay === "papel" && game.opponentPlay === "piedra");
      if (playerWins) {
        playerScore++;
      } else if (!playerWins) {
        opponentScore++;
      }
    });

    return { playerScore, opponentScore };
  },
  loadHistory() {
    const currentState = this.getState();
    const savedHistory = localStorage.getItem(
      "gameroom_" + currentState.gameroomId,
    );
    if (savedHistory) {
      this.data.history = JSON.parse(savedHistory);
    }
  },
};
export { state, plays };
