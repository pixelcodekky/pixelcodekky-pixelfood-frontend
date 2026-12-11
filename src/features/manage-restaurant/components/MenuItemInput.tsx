import { useFormContext } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form';
import { Input } from '@/shared/ui/input';
import { Button } from '@/shared/ui/button';
import { Trash } from 'lucide-react';

type Props = {
    index: number;
    removeMenuItem: () => void;
};

const MenuItemInput = ({ index, removeMenuItem }: Props) => {
    const { control } = useFormContext();

    return (
        <div className="flex flex-row items-end gap-2">
            <FormField
                control={control}
                name={`menuItems.${index}.name`}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel className="flex items-center gap-1">
                            Name <FormMessage />
                        </FormLabel>
                        <FormControl>
                            <Input {...field} placeholder="Fried Rice" className="bg-background" />
                        </FormControl>
                    </FormItem>
                )}
            />
            <FormField
                control={control}
                name={`menuItems.${index}.price`}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel className="flex items-center gap-1">
                            Price (SGD) <FormMessage />
                        </FormLabel>
                        <FormControl>
                            <Input {...field} placeholder="5.5" className="bg-background" />
                        </FormControl>
                    </FormItem>
                )}
            />
            <Button
                type="button"
                onClick={removeMenuItem}
                aria-label={`Remove menu item ${index + 1}`}
                className="bg-background hover:bg-accent"
            >
                <Trash className="text-destructive hover:text-destructive h-fit" />
            </Button>
        </div>
    );
};

export default MenuItemInput;
