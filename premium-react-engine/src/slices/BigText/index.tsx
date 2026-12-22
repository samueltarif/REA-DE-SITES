import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";

/**
 * Props for `BigText`.
 */
export type BigTextProps = SliceComponentProps<Content.BigTextSlice>;

/**
 * Component for "BigText" Slices.
 */
const BigText = ({ slice }: BigTextProps): JSX.Element => {
  return (
    <section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      className="min-h-screen w-full overflow-hidden bg-[#FE6334] text-[#FEE832]"
    >
      <h2 className="grid w-full gap-[3vw] py-10 text-center font-black uppercase leading-[.7]">
        <div className="text-[28vw]">Sabor</div>
        <div className="grid gap-[3vw] text-[28vw] md:flex md:text-[11vw]">
          <span className="inline-block">que </span>
          <span className="inline-block max-md:text-[27vw]">faz </span>
          <span className="inline-block max-md:text-[32vw]">você </span>
        </div>
        <div className="text-[26vw]">Sorrir</div>
      </h2>
    </section>
  );
};

export default BigText;
