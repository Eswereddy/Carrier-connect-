const Footer = () => {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-gray-500 md:flex-row">
        <p>&copy; {new Date().getFullYear()} Career Connect. All rights reserved.</p>
        <div className="flex gap-4">
          <span>About</span>
          <span>Contact</span>
          <span>Privacy</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
