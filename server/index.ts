import { firestore, rtdb } from "./db";
import express from "express";
import { nanoid } from "nanoid";
import cors from "cors";
import { log } from "firebase/firestore/pipelines";
import e from "express";
import { fileURLToPath } from "url";
import { dirname } from "path";
import * as dotenv from "dotenv";
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(express.json());
app.use(cors());
const playersCollection = firestore.collection("players");
const gameroomsCollection = firestore.collection("gamerooms");

app.post("/signup", (req, res) => {
  const { nombre } = req.body;
  playersCollection
    .where("nombre", "==", nombre)
    .get()
    .then((response) => {
      if (response.empty) {
        playersCollection
          .add({
            nombre,
          })
          .then((newPlayerRef) => {
            res.json({
              id: newPlayerRef.id,
              new: true,
            });
          });
      } else {
        res.status(400).json({
          message: "Ya existe un player con ese nombre",
        });
      }
    });
});

app.post("/auth", (req, res) => {
  const { nombre } = req.body;
  playersCollection
    .where("nombre", "==", nombre)
    .get()
    .then((response) => {
      if (response.empty) {
        res.status(404).json({ message: "not found" });
      } else {
        res.json({
          id: response.docs[0].id,
        });
      }
    });
});

app.post("/gamerooms", (req, res) => {
  const { playerId } = req.body;
  playersCollection
    .doc(playerId.toString())
    .get()
    .then((snap) => {
      if (snap.exists) {
        const playerData = snap.data();
        const gameroomRef = rtdb.ref("gamerooms/" + nanoid());
        gameroomRef
          .set({
            currentGame: {
              [`playerOneId_${playerId}`]: {
                choice: "",
                name: playerData.nombre,
                online: true,
                start: false,
              },
            },
            owner: playerId,
          })
          .then(() => {
            const gameroomLongId = gameroomRef.key;
            const gameroomId = 1000 + Math.floor(Math.random() * 999);
            gameroomsCollection
              .doc(gameroomId.toString())
              .set({
                rtdbGameroomId: gameroomLongId,
              })
              .then(() => {
                res.json({
                  id: gameroomId.toString(),
                });
              });
          });
      } else {
        res.status(401).json({
          message: "Player not found",
        });
      }
    });
});

app.get("/gamerooms/:gameroomId", (req, res) => {
  const { playerId } = req.query;
  const { gameroomId } = req.params;

  playersCollection
    .doc(playerId.toString())
    .get()
    .then((snap) => {
      const snapPlayerData = snap.data();
      if (snap.exists) {
        gameroomsCollection
          .doc(gameroomId)
          .get()
          .then((snap) => {
            const data = snap.data();
            const gameroomRef = rtdb.ref("gamerooms/" + data.rtdbGameroomId);

            gameroomRef.once("value").then((snapshot) => {
              const currentGame = snapshot.val().currentGame || {};
              const playerCount = Object.keys(currentGame).length;

              if (playerCount < 2) {
                const playerDosData = {
                  choice: "",
                  name: snapPlayerData.nombre,
                  online: true,
                  start: false,
                };
                const updates = {};
                updates[`currentGame/playerTwoId_${playerId}`] = playerDosData;
                gameroomRef.update(updates);
              } else {
                console.log("Ya hay dos players en la gameroom.");
              }

              res.json(data);
            });
          });
      } else {
        res.status(401).json({
          message: "Player not found",
        });
      }
    });
});

app.post("/status/:gameroomLongId", async (req, res) => {
  const { online } = req.body;
  const { gameroomLongId } = req.params;
  const { playerId } = req.query;

  if (typeof online === "boolean") {
    const referencia = rtdb.ref(
      "gamerooms/" + gameroomLongId + "/currentGame/" + playerId,
    );
    await referencia.update({ online });
    res.json("El valor de online fue cambiado");
  } else {
    res
      .status(400)
      .json({ message: "El valor recibido no es un valor booleano" });
  }
});

app.post("/start/:gameroomLongId", async (req, res) => {
  const { start } = req.body;
  const { gameroomLongId } = req.params;
  const { playerId } = req.query;
  if (typeof start === "boolean") {
    const referencia = rtdb.ref(
      "gamerooms/" + gameroomLongId + "/currentGame/" + playerId,
    );
    await referencia.update({ start });
    res.json({ message: "El Valor de start fue cambiado" });
  } else {
    res
      .status(400)
      .json({ message: "El valor recibido no es un valor booleano" });
  }
});

app.post("/choice/:gameroomLongId", async (req, res) => {
  const { choice } = req.body;
  const { gameroomLongId } = req.params;
  const { playerId } = req.query;
  if (choice === "piedra" || choice === "papel" || choice === "tijera") {
    const referencia = rtdb.ref(
      "gamerooms/" + gameroomLongId + "/currentGame/" + playerId,
    );
    await referencia.update({ choice });
    res.json({ message: "Tu elección de jugada fue guardada" });
  } else {
    res.status(400).json({
      message: "Tu elección no corresponde a ninguna jugada disponible",
    });
  }
});
app.use(express.static("dist"));

app.get("/*path", (req, res) => {
  res.sendFile(__dirname + "/dist/index.html");
});
app.listen(3333, () => {
  console.log("El server corre en http://localhost:3333");
});
