const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerFile = require("../swagger-output.json");
const app = express();
const userRoutes = require("./modules/users/user.routes");
const transacaoRoutes = require("./modules/controle-financeiro/transacao.routes");
const {httpLogger} = require("./shared/logger/logger");

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
  : ["http://localhost:5173", "http://localhost:3000"]; // Fallback seguro para dev local

app.use(
  cors({
    origin: function (origin, callback) {
      // Permite requisições sem origin (como Postman, Insomnia, apps mobile ou servidores)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Bloqueado pela política de CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());
app.use(httpLogger);

require("./shared/database/models"); // Importa os modelos para garantir que os relacionamentos sejam aplicados

app.use("/api/users", userRoutes);
app.use("/api/transacoes", transacaoRoutes);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerFile));

module.exports = app;