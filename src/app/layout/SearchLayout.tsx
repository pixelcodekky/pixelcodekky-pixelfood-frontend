import { Suspense } from 'react';
import LoadingSkeleton from '@/shared/components/LoadingSkeleton';
import { Footer } from '@/app/layout/Footer';
import Header from '@/app/layout/Header';
import { Hero } from '@/app/layout/Hero';
import { useAppSelector } from '@/app/hooks';
import { SavedAddressList } from '@/features/address';
import { EditLocation, EditLocationSelector, setIsEdit } from '@/features/location';
import { useDispatch } from 'react-redux';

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
            <div className="flex-1">
                <Suspense fallback={<LoadingSkeleton />}>{children}</Suspense>
            </div>
            <Footer />
            {isEditLocation.isEdit && (
                <div
                    className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm animate-model-fade"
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
            )}
        </div>
    );
};

export default SearchLayout;
