import HomeScreen from "@/components/home/HomeScreen";
import { catalogue } from "@/content/activities";

export default function HomePage() {
  return <HomeScreen activities={catalogue} />;
}
