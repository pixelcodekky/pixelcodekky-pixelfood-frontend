import { cn } from '@/shared/lib/utils';
import { cuisineList } from '../lib/cuisines';
import { Label } from '@/shared/ui/label';
import { ChevronDown, ChevronUp, Filter } from 'lucide-react';
import { ChangeEvent, memo } from 'react';
import { Button } from '@/shared/ui/button';

type Props = {
    onChange: (cuisines: string[]) => void;
    selectedCuisines: string[];
    isExpanded: boolean;
    onExpandedClick: () => void;
    className?: string;
};

const CuisineFilter = memo(
    ({ onChange, selectedCuisines, isExpanded, onExpandedClick, className }: Props) => {
        const handleCuisinesChange = (event: ChangeEvent<HTMLInputElement>) => {
            const clickedCuisine = event.target.value;
            const isChecked = event.target.checked;
            const newCuisinesList = isChecked
                ? [...selectedCuisines, clickedCuisine]
                : selectedCuisines.filter((cuisine) => cuisine !== clickedCuisine);
            onChange(newCuisinesList);
        };

        return (
            <>
                <div className="space-y-2 flex flex-col">
                    <div className="flex">
                        <div className="flex justify-center text-md font-semibold text-sm">
                            <Filter size={18} strokeWidth={1} />
                            Cuisines
                        </div>
                    </div>

                    <div className={`${className} `}>
                        {cuisineList
                            .slice(0, isExpanded ? cuisineList.length : 7)
                            .map((cuisine) => {
                                const isSelected = selectedCuisines.includes(cuisine);
                                return (
                                    <div key={cuisine} className="flex mb-2">
                                        <input
                                            id={`cuisine_${cuisine}`}
                                            type="checkbox"
                                            className="peer sr-only"
                                            value={cuisine}
                                            checked={isSelected}
                                            onChange={handleCuisinesChange}
                                        />
                                        <Label
                                            htmlFor={`cuisine_${cuisine}`}
                                            className={cn(
                                                'flex flex-1 cursor-pointer items-center rounded-full border px-3 py-1 font-semibold transition-colors hover:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2',
                                                isSelected &&
                                                    'border-primary bg-primary-soft text-primary-soft-foreground hover:bg-primary-soft',
                                            )}
                                        >
                                            {cuisine}
                                        </Label>
                                    </div>
                                );
                            })}
                    </div>
                    <div className="item-center flex flex-row justify-center">
                        <Button
                            onClick={onExpandedClick}
                            variant="ghost"
                            className="mb-5 max-w-[200px]"
                        >
                            {isExpanded ? (
                                <span className="flex flex-row items-center">
                                    View Less <ChevronUp />
                                </span>
                            ) : (
                                <span className="flex flex-row items-center">
                                    View More <ChevronDown />
                                </span>
                            )}
                        </Button>
                    </div>
                </div>
            </>
        );
    },
);

export default CuisineFilter;
