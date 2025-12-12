import "./App.css";
import Intoduce from "./sections/intoduce";
import Capability from "./sections/capability";
import Tech from "./sections/tech";
import Career from "./sections/career";
import { Projects } from "./sections/projects";
import Contact from "./sections/contact";

function App() {
  return (
    <div className="min-h-screen max-w-[1920px] px-6 md:px-8 lg:px-10 w-full mx-auto flex flex-col items-center gap-32">
      <Intoduce />

      {/* <Header /> */}
      <Capability />
      <Tech />
      <Career />
      <Projects />
      <Contact />
    </div>
  );
}

export default App;
