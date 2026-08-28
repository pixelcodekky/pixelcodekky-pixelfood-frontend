import { Footer } from "@/components/Footer";
import Header from "@/components/Header";
import { Hero } from "@/components/Hero";
import EditLocation from "@/components/Location/EditLocation";
import { useAppSelector } from "@/statemgmt/hooks";
import { EditLocationSelector, setIsEdit } from "@/statemgmt/location/EditLocationSlice";
import { useDispatch } from "react-redux";

type Props = {
    children: React.ReactNode
    showHero?: boolean;
};

const SearchPageLayout = ({ children, showHero = false }: Props) => {
    const dispatch = useDispatch();
    const isEditLocation = useAppSelector(EditLocationSelector);

    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            {showHero && <Hero />}
            <div className="flex-1">
                {children}
            </div>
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
                        <EditLocation />
                    </div>
                </div>
            )}
        </div>
    );
}

export default SearchPageLayout;
