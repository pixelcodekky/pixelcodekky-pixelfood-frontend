import { Suspense } from 'react';
import LoadingSkeleton from '@/shared/components/LoadingSkeleton';
import { Footer } from '@/app/layout/Footer';
import Header from '@/app/layout/Header';
import { Hero } from '@/app/layout/Hero';
import { useAppSelector } from '@/app/hooks';
import { SavedAddressList } from '@/features/address';
import { EditLocation, EditLocationSelector, setIsEdit } from '@/features/location';
import { useDispatch } from 'react-redux';
import { Presence } from '@/shared/animation/Presence';

type Props = {
    children: React.ReactNode;
    showHero?: boolean;
};

const SearchLayout = ({ children, showHero = false }: Props) => {
    const dispatch = useDispatch();
    const isEditLocation = useAppSelector(EditLocationSelector);

    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            {showHero && <Hero />}
            <main className="flex-1">
                <Suspense fallback={<LoadingSkeleton />}>{children}</Suspense>
            </main>
            <Footer />
            {/* Fade only (y = 0): the overlay is position: fixed. */}
            <Presence show={isEditLocation.isEdit}>
                <div
                    className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
                    onClick={() => dispatch(setIsEdit())}
                >
                    <div
                        className="flex justify-center pt-24 px-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Suspense fallback={null}>
                            <EditLocation
                                renderSavedAddresses={(onSelect) => (
                                    <SavedAddressList
                                        className="block"
                                        handler={onSelect}
                                        asAbsoluteClass={false}
                                    />
                                )}
                            />
                        </Suspense>
                    </div>
                </div>
            </Presence>
        </div>
    );
};

export default SearchLayout;
