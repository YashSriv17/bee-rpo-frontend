import React, { useState, useEffect } from "react";
import logo1 from "../assets/images/logo1.png";
import logo2 from "../assets/images/logo2.png";
import inlineLogo from "../assets/pageheader_images/RCO Logo.png";
import deloitte_theme from "../theme";
import { Button, Menu, MenuButton, MenuList, MenuItem, background } from "@chakra-ui/react";
import { ChevronDownIcon } from "@chakra-ui/icons";

const PageHeader = () => {
  const [currentFontSize, setCurrentFontSize] = useState("medium");
  const [language, setLanguage] = useState("en"); // "en" or "hi"

  useEffect(() => {
    const sizeMap = { small: "14px", medium: "16px", large: "18px" };
    document.documentElement.style.fontSize = sizeMap[currentFontSize] || "16px";
  }, [currentFontSize]);

  // Title text based on language
  // const titleText = language === "hi" ? "राष्ट्रीय आरसीओ पोर्टल" : "National RCO Portal";

  return (
    <header
      className="flex items-center justify-between w-full bg-white border-b shadow-md"
      style={{
        paddingTop: "0.20rem",
        paddingBottom: "0.20rem",
        paddingLeft: deloitte_theme.paddingX,
        paddingRight: deloitte_theme.paddingX,
      }}
    >
      <a className="w-[25%]" href="https://powermin.gov.in/" target="_blank" rel="noopener noreferrer">
        <img src={logo1} style={{ height: "4.9rem" }} alt="Logo 1" className="object-contain" />
      </a>

      <div className="w-[50%] flex items-center justify-center gap-2">
        <img src={inlineLogo} alt="Inline Logo" style={{ height: "5.1rem" }} />
        {/* <h2
          style={{
            fontFamily: "Calibri",
            color: deloitte_theme.black,
            fontWeight: "bold",
            fontSize: "2rem",
            margin: 0,
          }}
        >
          {titleText}
        </h2> */}
      </div>

      <div className="flex items-center justify-center px-5">
        {/* <div className="w-full flex items-center gap-1">
          <button
            onClick={() => setCurrentFontSize("small")}
            className="p-2 font-bold"
            style={{
              backgroundColor: currentFontSize === "small" ? deloitte_theme.secondary : deloitte_theme.white,
              color: currentFontSize === "small" ? deloitte_theme.white : deloitte_theme.black,
            }}
          >
            A<sup>−</sup>
          </button>
          <button
            onClick={() => setCurrentFontSize("medium")}
            className="p-2 font-bold"
            style={{
              backgroundColor: currentFontSize === "medium" ? deloitte_theme.secondary : deloitte_theme.white,
              color: currentFontSize === "medium" ? deloitte_theme.white : deloitte_theme.black,
            }}
          >
            A
          </button>
          <button
            onClick={() => setCurrentFontSize("large")}
            className="font-bold text-white"
            style={{
              backgroundColor: currentFontSize === "large" ? deloitte_theme.secondary : deloitte_theme.white,
              color: currentFontSize === "large" ? deloitte_theme.white : deloitte_theme.black,

            }}
          >
            A<sup>+</sup>
          </button>
        </div> */}

        <Menu>
          <MenuButton w="6rem" fontSize="lg" fontWeight="normal" px={deloitte_theme.paddingY} as={Button} rightIcon={<ChevronDownIcon />} variant="ghost">
            {language === "hi" ? "हिन्दी" : "English"}
          </MenuButton>
          <MenuList>
            <MenuItem onClick={() => setLanguage("en")}>English</MenuItem>
            <MenuItem onClick={() => setLanguage("hi")}>हिन्दी</MenuItem>
          </MenuList>
        </Menu>
      </div>

      <a className="w-[20%]" href="https://beeindia.gov.in/" target="_blank" rel="noopener noreferrer">
        <img src={logo2} style={{ height: "4.9rem" }} alt="Logo 2" className="object-contain" />
      </a>
    </header>
  );
};

export default PageHeader;
