function ButtonNavigate({ text = "Click", event, style }) {
  return (
    <button
      onClick={event?.onClick ?? event}
      className={
        style +
        " transition duration-100 hover:bg-black p-1 cursor-pointer text-white"
      }
    >
      {text}
    </button>
  );
}

export default ButtonNavigate;
