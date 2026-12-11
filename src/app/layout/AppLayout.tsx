import { Suspense } from 'react';
import LoadingSkeleton from '@/shared/components/LoadingSkeleton';
import { Footer } from '@/app/layout/Footer';
import Header from '@/app/layout/Header';
import { Hero } from '@/app/layout/Hero';

type Props = {
    children: React.ReactNode;
    showHero?: boolean;
};

const Layout = ({ children, showHero = false }: Props) => {
    return (
        <div className="relative flex flex-col min-h-screen">
            <Header />
            {showHero && <Hero />}
            <main className="container mx-auto flex-1 py-3">
                <Suspense fallback={<LoadingSkeleton />}>{children}</Suspense>
            </main>
            <Footer />
        </div>
    );
};

export default Layout;
