/** Home page banner. The search card on the home page overlaps its bottom edge (`-mt-20`). */
export const Hero = () => (
    <section className="bg-primary text-primary-foreground dark:bg-primary-soft dark:text-primary-soft-foreground">
        <div className="container flex flex-col items-center gap-2 px-4 pb-28 pt-10 text-center md:px-6 md:pb-32 md:pt-16">
            <p className="text-4xl font-extrabold tracking-tight md:text-6xl">Pixel Food</p>
            <p className="text-base opacity-90 md:text-xl">
                Your neighbourhood favourites, delivered across Singapore.
            </p>
        </div>
    </section>
);
