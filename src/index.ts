import { readConfig, setUser } from "./config";

function main() {
  setUser("Niall");
  const config = readConfig();
  console.log(config);
}

main();
