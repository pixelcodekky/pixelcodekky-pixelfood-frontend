import { Footer } from '@/components/layout/Footer';
import Header from '@/components/layout/Header';
import { Hero } from '@/components/layout/Hero';

type Props = {
    children: React.ReactNode;
    showHero?: boolean;
};
const OrderPageLayout = ({ children, showHero = false }: Props) => {
    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            {showHero && <Hero />}
            <div className="bg-gray-50 py-5">{children}</div>
            <Footer />
        </div>
    );
};

export default OrderPageLayout;
