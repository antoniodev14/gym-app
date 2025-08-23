import { Redirect } from "expo-router";

export default function Index() {
  // al arrancar, redirigimos a login
  return <Redirect href="/login" />;
}