import { NewsComponent } from '../components/NewsComponent';
import dashboardImage from "../assets/images/home_page_graphic_elements.svg";

const HomePage = () => {
  return (
    <div className="relative w-full min-h-[calc(100vh-10rem)] flex flex-row items-center justify-center gap-6 ">

      {/* Responsive Image */}
      <div className="absolute top-2 left-0 w-[80%] h-[calc(100vh-10rem)] z-[-1] overflow-hidden flex items-center justify-center">
        <img
          src={dashboardImage}
          alt="Dashboard Illustration"
          className="w-full h-full object-contain"
        />
      </div>

      {/* News Component */}
      <div className="w-full max-w-5xl">
        <NewsComponent />
      </div>
    </div>
  );
};

export default HomePage;
