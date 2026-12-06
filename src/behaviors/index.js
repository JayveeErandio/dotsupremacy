// src/behaviors/index.js
import greenBehavior from "./greenBehavior";
import redBehavior from "./redBehavior";
import blueBehavior from "./blueBehavior";

const entityTypes = {
  green: greenBehavior,
  red: redBehavior,
  blue: blueBehavior,
};

export default entityTypes;
