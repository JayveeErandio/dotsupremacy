const Green = {
  body: (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <ellipse
        cx="50"
        cy="50"
        rx="38"
        ry="38"
        fill="#4BC84B"
        stroke="black"
        stroke-width="1.5"
      />
      <g fill="none" stroke="white" stroke-width="2" stroke-linecap="round">
        <path d="M 35.5 21 A 32.5 32.5 0 0 1 44.5 18" />
        <path d="M 48.5 17.5 A 32.5 32.5 0 0 1 49.5 17.5" />
      </g>
    </svg>
  ),
  pupils: (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <g id="left-pupil">
        <circle cx="38.5" cy="58.5" r="9" fill="#4BC84B" />
        <circle cx="38.5" cy="58.5" r="5.5" fill="black" />
        <circle cx="40.5" cy="55.5" r="2" fill="white" />
      </g>
      <g id="right-pupil">
        <circle cx="63" cy="58.5" r="9" fill="#4BC84B" />
        <circle cx="63" cy="58.5" r="5.5" fill="black" />
        <circle cx="65" cy="55.5" r="2" fill="white" />
      </g>
    </svg>
  ),
  eyebrows: (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <g id="eyebrows" fill="black">
        <path d="M 26 42 C 28.5 38.5 35 37 39.5 38.5 A 1 1 0 0 1 39 40.5 C 34.5 41 30.5 43 28.5 45.5 A 1.5 1.9 0 0 1 26 42 Z" />
        <path d="M 75.5 42 C 73 38.5 66.5 37 62 38.5 A 1 1 0 0 0 62.5 40.5 C 67 41 71 43 73 45.5 A 1.5 1.9 0 0 0 75.5 42 Z" />
      </g>
    </svg>
  ),
  eyelid: (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <g id="eyelids" fill="#4BC84B">
        <rect x="25.5" y="45.5" width="26" height="1" />
        <rect x="50" y="45.5" width="26" height="1" />
      </g>
    </svg>
  ),
  outline: (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <g id="eye-borders" fill="none" stroke="black" stroke-width="1.5">
        <circle cx="38.5" cy="58.5" r="12" />
        <circle cx="63" cy="58.5" r="12" />
      </g>
    </svg>
  ),
  eyeball: (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <circle cx="38.5" cy="58.5" r="12" fill="#eee" />
      <circle cx="63" cy="58.5" r="12" fill="#eee" />
    </svg>
  ),
};

export default Green;
