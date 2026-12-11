import { Footer } from '@/components/layout/Footer';
import Header from '@/components/layout/Header';
import { Hero } from '@/components/layout/Hero';
import { useAppSelector } from '@/statemgmt/hooks';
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
            <div className="flex-1">{children}</div>
            <Footer />
            {isEditLocation.isEdit && (
                <div
                    className="fixed inset-0 z-50 bg-gray-400 bg-opacity-50 animate-model-fade"
                    onClick={() => dispatch(setIsEdit())}
                >
                    <div
                        className="flex justify-center pt-24 px-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <EditLocation
                            renderSavedAddresses={(onSelect) => (
                                <SavedAddressList
                                    className="block"
                                    handler={onSelect}
                                    asAbsoluteClass={false}
                                />
                            )}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default SearchLayout;
