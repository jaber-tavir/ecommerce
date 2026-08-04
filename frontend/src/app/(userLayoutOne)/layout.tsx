import ShoppingCartModal from "./components/ui/ShoppingCartModal";

export default function UserLayout({ children }) {
  return (
    <div>
         {/* <ShoppingCartModal  /> */}
      <main>{children}</main>
    </div>
  );
}
