import Navbar from "./Navbar";

const Layout = ({ children }) => {
  return (
    <div className="h-screen overflow-hidden">
      <div className="flex flex-col h-full">
        <Navbar />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
export default Layout;
