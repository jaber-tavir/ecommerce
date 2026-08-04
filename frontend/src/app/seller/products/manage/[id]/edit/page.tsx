"use client";

import TextEditor from "@/components/TextEditor";
import InputField from "@/components/InputField";
import SelectField from "@/components/SelectField";
import SwitchToggle from "@/components/SwitchToggle";
import DateRangePicker from "@/components/DateRangePicker";
import RadioToggleGroup from "@/components/RadioToggleGroup";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams } from "next/navigation";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import { Trash2, RefreshCw, UploadCloud } from "lucide-react";

interface WarehouseStockForVariant {
  warehouse_id: number;
  qty: string;
}

interface Variant {
  id: number | null;
  color_id: number;
  size_id: number | null;
  customer_price: string;
  admin_price: string;
  qty: string;
  img: File | null;
  imgPreview: string | null;
  originalImgPreview: string | null;
  color_name: string;
  size_name: string;
  sku: string;
  deleted: boolean;
  warehouse_stocks: WarehouseStockForVariant[];
  item_id?: number | null;
}

type Option = {
  label: string;
  value: number;
};

type WarehouseStock = {
  warehouse_id: number | null;
  qty: string;
};

export default function EditProduct() {
  const { id } = useParams();
  const [categories, setCategories] = useState<Option[]>([]);
  const [subCategories, setSubCategories] = useState<Option[]>([]);
  const [childCategories, setChildCategories] = useState<Option[]>([]);
  const [brands, setBrands] = useState<Option[]>([]);
  const [colors, setColors] = useState<Option[]>([]);
  const [sizes, setSizes] = useState<Option[]>([]);
  const [flashDeals, setFlashDeal] = useState<Option[]>([]);
  const [loading, setLoading] = useState(true);
  const [units, setUnits] = useState<Option[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  const [warehouses, setWarehouses] = useState<Option[]>([]);
  const [warehouseStatus, setWarehouseStatus] = useState<any>(null);
  const [warehouseStocks, setWarehouseStocks] = useState<WarehouseStock[]>([
    { warehouse_id: null, qty: "" },
  ]);

  const [form, setForm] = useState({
    name: "",
    code: "",
    barcode: "",
    category_id: null as number | null,
    sub_category_id: null as number | null,
    child_category_id: null as number | null,
    flash_deal_id: null as number | null,
    flash_deal_price: "",
    regular_discount_type: "",
    brand_id: null as number | null,
    discount_type: "",
    color_id: [] as number[],
    size_id: [] as number[],
    shipping_type: "free_shipping",
    published: "",
    images: Array(5)
      .fill(null)
      .map(() => ({
        file: null as File | null,
        preview: null as string | null,
        originalPreview: null as string | null,
        deleted: false,
      })),
    admin_price: "",
    customer_price: "",
    discount: "",
    current_stock: "",
    unit: "",
    min_qty: "",
    sku: "",
    video_link: "",
    description: "",
    low_stock_quantity: "",
    shipping_days: "",
    flat_shipping_cost: "",
    stock_visibility_state: "hide",
    cash_on_delivery: 1,
    todays_deal: 0,
    featured: 0,
    refundable: 0,
    warranty: 0,
    video_provider: null as string | null,
    variants: [] as Variant[],
    is_quantity_multiplied: 0,
    discount_date_range: null as any,
  });

  // Calculate total warehouse quantity
  const calculateTotalWarehouseQty = useCallback((): number => {
    if (Number(warehouseStatus?.warehouse_status) !== 1) return 0;
    
    const total = warehouseStocks.reduce((sum, stock) => {
      if (stock.warehouse_id && stock.qty) {
        return sum + (parseFloat(stock.qty) || 0);
      }
      return sum;
    }, 0);
    
    return total;
  }, [warehouseStocks, warehouseStatus]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    
    if (name === "current_stock") {
      const currentStock = parseFloat(value) || 0;
      const totalWarehouseQty = calculateTotalWarehouseQty();
      
      if (currentStock < totalWarehouseQty) {
        toast.error(`Warehouse total quantity (${totalWarehouseQty}) cannot be greater than current stock (${value})`);
        return;
      }
    }
    
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const fetchData = useCallback(
    async (url: string, setter: (data: any[]) => void, errorMsg: string) => {
      try {
        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "application/json",
          },
        });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();
        const options = json.map((item: any) => ({
          value: item.id,
          label: item.name || item.value || item.title,
        }));
        setter(options);
      } catch (err) {
        if (err instanceof Error) {
          toast.error(`${errorMsg}: ${err.message}`);
        } else {
          toast.error(`${errorMsg}: ${String(err)}`);
        }
      }
    },
    [],
  );

  const fetchSubCategories = useCallback(async (categoryId: number | null) => {
    if (!categoryId) {
      setSubCategories([]);
      return;
    }
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/categories/get-sub-category-by-category-id`,
        {
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "application/json",
          },
          method: "POST",
          body: JSON.stringify({ id: categoryId }),
        },
      );
      const data = await res.json();
      const options = data.map((cat: any) => ({
        value: cat.id,
        label: cat.name,
      }));
      setSubCategories(options);
    } catch (err: any) {
      toast.error(`Failed to fetch sub-categories: ${err.message}`);
    }
  }, []);

  const fetchChildCategories = useCallback(
    async (subCategoryId: number | null) => {
      if (!subCategoryId) {
        setChildCategories([]);
        return;
      }
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/categories/get-sub-category-by-category-id`,
          {
            headers: {
              Authorization: `Bearer ${getCookie("token")}`,
              "Content-Type": "application/json",
            },
            method: "POST",
            body: JSON.stringify({ id: subCategoryId }),
          },
        );
        const data = await res.json();
        const options = data.map((cat: any) => ({
          value: cat.id,
          label: cat.name,
        }));
        setChildCategories(options);
      } catch (err: any) {
        toast.error(`Failed to fetch child categories: ${err.message}`);
      }
    },
    [],
  );

  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      await Promise.all([
        fetchData(
          `${process.env.NEXT_PUBLIC_API_URL}/categories/get-category`,
          setCategories,
          "Failed to fetch categories",
        ),
        fetchData(
          `${process.env.NEXT_PUBLIC_API_URL}/brands/get-brands`,
          setBrands,
          "Failed to fetch brands",
        ),
        fetchData(
          `${process.env.NEXT_PUBLIC_API_URL}/units/get-units`,
          setUnits,
          "Failed to fetch units",
        ),
        fetchData(
          `${process.env.NEXT_PUBLIC_API_URL}/colors/get-color`,
          setColors,
          "Failed to fetch colors",
        ),
        fetchData(
          `${process.env.NEXT_PUBLIC_API_URL}/attribute-values/get-attribute-value`,
          setSizes,
          "Failed to fetch sizes",
        ),
        fetchData(
          `${process.env.NEXT_PUBLIC_API_URL}/offers/get-flash-deals`,
          setFlashDeal,
          "Failed to fetch flash deals",
        ),
        fetchData(
          `${process.env.NEXT_PUBLIC_API_URL}/warehouses/get-warehouses`,
          setWarehouses,
          "Failed to fetch warehouses"
        ),
      ]);
      setLoading(false);
    };
    loadInitialData();
  }, [fetchData]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchWareHouseStatus = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/settings/check-warehouses-active`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
            "Content-Type": "application/json",
          },
          signal: controller.signal,
        });

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

        const json = await res.json();
        setWarehouseStatus(json);
      } catch (err: any) {
        if (err.name !== "AbortError") console.error(err);
      }
    };

    fetchWareHouseStatus();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const fetchProductData = async () => {
      if (!id) return;
      setDataLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/products/${id}`,
          {
            headers: {
              Authorization: `Bearer ${getCookie("token")}`,
              "Content-Type": "application/json",
            },
          },
        );
        
        if (res.status === 403) {
          window.location.href = "/seller/products/manage/all";
          return;
        }
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        
        const data = await res.json();
        const product = data?.main_product?.product;
        const items = data?.main_product?.items;

        setCategories(
          data.categories.map((cat: any) => ({
            value: cat.id,
            label: cat.name,
          })) || [],
        );

        // Fetch subcategories and child categories for loaded product
        await fetchSubCategories(product.category_id || null);
        await fetchChildCategories(product.sub_category_id || null);

        const photos = product.photos ? JSON.parse(product.photos) : [];

        // Parse warehouse_stocks if exists
        const productWarehouseStocks = items[0]?.warehouse_stocks 
          ? typeof items[0]?.warehouse_stocks === 'string' 
            ? JSON.parse(items[0]?.warehouse_stocks)
            : items[0]?.warehouse_stocks
          : [{ warehouse_id: null, qty: "" }];

        setWarehouseStocks(productWarehouseStocks);

        const mappedForm = {
          name: product.name || "",
          code: product.code || "",
          barcode: product.barcode || "",
          category_id: product.category_id || null,
          sub_category_id: product.sub_category_id || null,
          child_category_id: product.child_category_id || null,
          flash_deal_id: product.flashDeal?.flash_deal_id || null,
          flash_deal_price: product.flashDeal?.discount?.toString() || "",
          regular_discount_type: product.discount_type || "",
          brand_id: product.brand_id || null,
          discount_type: product.flashDeal?.discount_type || "",
          color_id: product.colors
            ? JSON.parse(product.colors).map((id: string) => parseInt(id))
            : [],
          size_id: product.attributes
            ? JSON.parse(product.attributes).map((id: string) => parseInt(id))
            : [],
          shipping_type:
            product.shipping_type === "flat_rate"
              ? "flat_rate"
              : "free_shipping",
          images: Array(5)
            .fill(null)
            .map((_, index) => {
              const preview =
                index === 0
                  ? product.thumbnail_img
                    ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${product.thumbnail_img}`
                    : null
                  : photos[index]
                  ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${photos[index]}`
                  : null;
              return {
                file: null,
                preview,
                originalPreview: preview,
                deleted: false,
              };
            }),
          admin_price: product.seller_price?.toString() || "",
          customer_price: product.unit_price?.toString() || "",
          discount: product.discount?.toString() || "",
          current_stock: items?.[0]?.stock?.stock?.toString() || "",
          unit: product.unit || "",
          min_qty: product.min_qty?.toString() || "",
          sku: product.slug || "",
          video_link: product.video_link || "",
          description: product.description || "",
          low_stock_quantity: product.low_stock_quantity?.toString() || "",
          shipping_days: product.est_shipping_days?.toString() || "",
          flat_shipping_cost: product.shipping_cost?.toString() || "",
          stock_visibility_state: product.stock_visibility_state || "hide",
          cash_on_delivery: product.cash_on_delivery ? 1 : 0,
          todays_deal: product.todays_deal ? 1 : 0,
          featured: product.featured ? 1 : 0,
          refundable: product.refundable ? 1 : 0,
          warranty: product.has_warranty ? 1 : 0,
          video_provider: product.video_provider || null,
          variants: (product.variant_product == 1 && items)
            ? items.map((stock: any) => {
                const parts = stock.skuCode.split("-");
                const color_name = parts[0] || "";
                const size_name = parts[1] || "";
                const color = colors.find((c) => c.label === color_name);
                const size = sizes.find((s) => s.label === size_name);
                const imgPreview = stock.product_image
                  ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${stock.product_image}`
                  : null;
                
                // Parse warehouse stocks for this variant
                const variantWarehouseStocks = stock?.warehouse_stocks
                  ? typeof stock.warehouse_stocks === 'string'
                    ? JSON.parse(stock.warehouse_stocks)
                    : stock.warehouse_stocks
                  : warehouses.map((w) => ({
                      warehouse_id: w.value,
                      qty: "",
                    }));

                return {
                  id: stock?.stock?.id,
                  item_id: stock.id,
                  color_id: color ? color.value : 0,
                  size_id: size ? size.value : null,
                  customer_price: stock.price?.toString() || "",
                  admin_price: stock.seller_price?.toString() || "",
                  qty: stock?.stock?.stock?.toString() || "",
                  img: null,
                  imgPreview,
                  originalImgPreview: imgPreview,
                  color_name,
                  size_name,
                  sku: stock.skuCode || "",
                  deleted: false,
                  warehouse_stocks: variantWarehouseStocks,
                };
              })
            : [],
          is_quantity_multiplied: product.is_quantity_multiplied ? 1 : 0,
          discount_date_range:
            product.discount_start_date && product.discount_end_date
              ? {
                  startDate: new Date(product.discount_start_date * 1000),
                  endDate: new Date(product.discount_end_date * 1000),
                  key: "selection",
                }
              : null,
        };
        
        const loadedVariants = mappedForm.variants;
        const uniqueColorIds = [
          ...new Set(
            loadedVariants.map((v) => v.color_id).filter((id) => id > 0),
          ),
        ];
        const uniqueSizeIds = [
          ...new Set(
            loadedVariants.map((v) => v.size_id).filter((id) => id !== null),
          ),
        ];
        mappedForm.color_id = uniqueColorIds;
        mappedForm.size_id = uniqueSizeIds;
        
        // Ensure all variants have warehouse_stocks
        if (Number(warehouseStatus?.warehouse_status) === 1) {
          mappedForm.variants = mappedForm.variants.map(variant => ({
            ...variant,
            warehouse_stocks: variant.warehouse_stocks || warehouses.map((w) => ({
              warehouse_id: w.value,
              qty: "",
            })),
          }));
        }
        
        setForm(mappedForm);
      } catch (err) {
        if (err instanceof Error) {
          toast.error(`Failed to load product: ${err.message}`);
        } else {
          toast.error(`Failed to load product: ${String(err)}`);
        }
      } finally {
        setDataLoading(false);
      }
    };
    
    if (warehouses.length > 0) {
      fetchProductData();
    }
  }, [id, colors, sizes, fetchSubCategories, fetchChildCategories, warehouses, warehouseStatus]);

  const validateImage = (file: File): Promise<boolean> => {
    return new Promise((resolve) => {
      if (!file.type.startsWith("image/")) {
        toast.error("Only image files are allowed.");
        resolve(false);
        return;
      }
      const maxSize = 2400;
      const img = new Image();
      img.onload = () => {
        if (
          img.width &&
          img.height &&
          (img.width > maxSize || img.height > maxSize)
        ) {
          toast.error("Image must be 2400px × 2400px or smaller.");
          resolve(false);
        } else {
          resolve(true);
        }
      };
      img.onerror = () => {
        resolve(true);
      };
      try {
        img.src = URL.createObjectURL(file);
      } catch {
        resolve(true);
      }
    });
  };

  const readFileAsDataURL = (file: File): Promise<string> =>
    new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result as string);
      fr.onerror = rej;
      fr.readAsDataURL(file);
    });

  const handleProductFileSelect = async (
    index: number,
    e: React.ChangeEvent<HTMLInputElement> | FileList | null,
  ) => {
    const file = e instanceof FileList ? e[0] : e?.target?.files?.[0] || null;
    if (!file) return;
    if (!(await validateImage(file))) return;
    const dataUrl = await readFileAsDataURL(file);
    setForm((prev) => {
      const newImages = [...prev.images];
      newImages[index] = {
        file,
        preview: dataUrl,
        originalPreview: dataUrl,
        deleted: false,
      };
      return { ...prev, images: newImages };
    });
  };

  const handleProductDrop = async (files: FileList) => {
    const fileArray = Array.from(files).slice(0, 5);
    setForm((prev) => {
      const newImages = [...prev.images];
      let i = 0;
      for (let f of fileArray) {
        while (i < newImages.length && newImages[i]?.file) i++;
        if (i >= newImages.length) i = 0;
        newImages[i] = {
          file: f,
          preview: newImages[i]?.preview ?? null,
          originalPreview: newImages[i]?.originalPreview ?? null,
          deleted: false,
        };
        i++;
      }
      return { ...prev, images: newImages };
    });

    for (let i = 0; i < Math.min(fileArray.length, 5); i++) {
      const file = fileArray[i];
      if (file) {
        const dataUrl = await readFileAsDataURL(file);
        setForm((prev) => {
          const newImages = [...prev.images];
          const slot = newImages.findIndex((x) => x.file === file);
          if (slot >= 0)
            newImages[slot] = {
              file,
              preview: dataUrl,
              originalPreview: dataUrl,
            };
          return { ...prev, images: newImages };
        });
      }
    }
  };

  const handleRemoveProductImage = (index: number) => {
    setForm((prev) => {
      const newImages = [...prev.images];
      newImages[index] = { ...newImages[index], preview: null, deleted: true };
      return { ...prev, images: newImages };
    });
  };

  const handleVariantFileSelect = async (
    varIndex: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;
    if (!(await validateImage(file))) return;
    const dataUrl = await readFileAsDataURL(file);
    updateVariant(varIndex, {
      img: file,
      imgPreview: dataUrl,
      originalImgPreview: dataUrl,
      deleted: false,
    });
  };

  const removeVariantImage = (varIndex: number) => {
    updateVariant(varIndex, { imgPreview: null, deleted: true });
  };

  const generateVariantsFunc = (
    colorIds: number[],
    sizeIds: number[],
    colors: Option[],
    sizes: Option[],
    warehouses: Option[]
  ) => {
    const hasColors = colorIds.length > 0;
    const hasSizes = sizeIds.length > 0;
    let variants: Variant[] = [];

    // Initialize warehouse stocks for each variant if warehouse is enabled
    const initialWarehouseStocks = Number(warehouseStatus?.warehouse_status) === 1
      ? warehouses.map((warehouse) => ({
          warehouse_id: warehouse.value,
          qty: "",
        }))
      : [];

    if (hasColors && hasSizes) {
      colorIds.forEach((colorId) => {
        sizeIds.forEach((sizeId) => {
          const color_name =
            colors.find((c) => c.value === colorId)?.label || "";
          const size_name = sizes.find((s) => s.value === sizeId)?.label || "";
          let sku = color_name;
          if (size_name) sku += (sku ? "-" : "") + size_name;
          variants.push({
            id: null,
            color_id: colorId,
            size_id: sizeId,
            customer_price: "",
            admin_price: "",
            qty: "",
            img: null,
            imgPreview: null,
            originalImgPreview: null,
            color_name,
            size_name,
            sku,
            deleted: false,
            warehouse_stocks: [...initialWarehouseStocks],
          });
        });
      });
    } else if (hasColors) {
      colorIds.forEach((colorId) => {
        const color_name = colors.find((c) => c.value === colorId)?.label || "";
        let sku = color_name;
        variants.push({
          id: null,
          color_id: colorId,
          size_id: null,
          customer_price: "",
          admin_price: "",
          qty: "",
          img: null,
          imgPreview: null,
          originalImgPreview: null,
          color_name,
          size_name: "",
          sku,
          deleted: false,
          warehouse_stocks: [...initialWarehouseStocks],
        });
      });
    } else if (hasSizes) {
      sizeIds.forEach((sizeId) => {
        const size_name = sizes.find((s) => s.value === sizeId)?.label || "";
        let sku = size_name;
        variants.push({
          id: null,
          color_id: 0,
          size_id: sizeId,
          customer_price: "",
          admin_price: "",
          qty: "",
          img: null,
          imgPreview: null,
          originalImgPreview: null,
          color_name: "",
          size_name,
          sku,
          deleted: false,
          warehouse_stocks: [...initialWarehouseStocks],
        });
      });
    }

    return variants;
  };

  const generateVariants = useMemo(
    () => generateVariantsFunc(form.color_id, form.size_id, colors, sizes, warehouses),
    [form.color_id, form.size_id, colors, sizes, warehouses, warehouseStatus]
  );

  const updateVariant = (index: number, updates: Partial<Variant>) => {
    const newVariants = [...form.variants];
    const base = generateVariants[index] ?? {
      id: null,
      item_id: null,
      color_id: 0,
      size_id: null,
      customer_price: "",
      admin_price: "",
      qty: "",
      img: null,
      imgPreview: null,
      originalImgPreview: null,
      color_name: "",
      size_name: "",
      sku: "",
      deleted: false,
      warehouse_stocks: Number(warehouseStatus?.warehouse_status) === 1
        ? warehouses.map((w) => ({
            warehouse_id: w.value,
            qty: "",
          }))
        : [],
    };
    const existing = form.variants[index] || {};
    const color_name = updates.color_name ?? base.color_name;
    const size_name = updates.size_name ?? base.size_name;
    let sku = color_name;
    if (size_name) sku += (sku ? "-" : "") + size_name;
    
    // Preserve warehouse stocks if they exist
    const warehouse_stocks = updates.warehouse_stocks ?? existing.warehouse_stocks ?? base.warehouse_stocks;
    
    newVariants[index] = { ...base, ...existing, ...updates, sku, warehouse_stocks };
    setForm((prev) => ({ ...prev, variants: newVariants }));
  };

  // Function to update warehouse stock for a specific variant
  const updateVariantWarehouseStock = (
    variantIndex: number,
    warehouseId: number,
    qty: string
  ) => {
    const variant = form.variants[variantIndex];
    if (!variant) return;

    const updatedWarehouseStocks = variant.warehouse_stocks.map((stock) =>
      Number(stock.warehouse_id) === Number(warehouseId) ? { ...stock, qty } : stock
    );

    const newVariants = [...form.variants];
    newVariants[variantIndex] = {
      ...variant,
      warehouse_stocks: updatedWarehouseStocks,
    };

    // Calculate total quantity from warehouse stocks
    const totalQty = updatedWarehouseStocks.reduce((sum, stock) => {
      const qtyNum = parseFloat(stock.qty) || 0;
      return sum + qtyNum;
    }, 0).toString();

    newVariants[variantIndex].qty = totalQty;
    
    setForm((prev) => ({
      ...prev,
      variants: newVariants,
    }));
  };

  const addWarehouseRow = () => {
    if (!form.current_stock || parseFloat(form.current_stock) <= 0) {
      toast.error("Please set current stock first before adding warehouse stock");
      return;
    }

    setWarehouseStocks((prev) => [
      ...prev,
      { warehouse_id: null, qty: "" },
    ]);
  };

  const removeWarehouseRow = (index: number) => {
    setWarehouseStocks((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  const updateWarehouseRow = (
    index: number,
    key: keyof WarehouseStock,
    value: any
  ) => {
    if (key === "warehouse_id") {
      // Get all warehouse IDs except the current row
      const otherWarehouseIds = warehouseStocks
        .filter((_, i) => i !== index)
        .map(stock => stock.warehouse_id)
        .filter(id => id !== null);

      // Check if new warehouse is already selected in another row
      if (value !== null && otherWarehouseIds.includes(value)) {
        toast.error("This warehouse is already selected. Please choose a different warehouse.");
        return;
      }
    }

    if (key === "qty") {
      const currentStock = parseFloat(form.current_stock) || 0;
      const otherWarehousesQty = warehouseStocks.reduce((sum, stock, i) => {
        if (i !== index && stock.warehouse_id && stock.qty) {
          return sum + (parseFloat(stock.qty) || 0);
        }
        return sum;
      }, 0);
      
      const newQty = parseFloat(value) || 0;
      const totalWithNewQty = otherWarehousesQty + newQty;
      
      if (totalWithNewQty > currentStock) {
        toast.error(`Total warehouse quantity (${totalWithNewQty}) cannot exceed current stock (${currentStock})`);
        return;
      }
    }

    setWarehouseStocks((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [key]: value };
      return updated;
    });
  };

  // Custom onWheel handler for number inputs
  const handleNumberInputWheel = (e: React.WheelEvent<HTMLInputElement>) => {
    e.preventDefault();
    e.currentTarget.blur();
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const buttonValue = (e.nativeEvent as any).submitter?.value;

    // Basic validation
    if (!form.name || !form.code) {
      toast.error("Name and Code are required.");
      return;
    }
    if (!form.images[0].file && !form.images[0].preview) {
      toast.error("Cover image is required.");
      return;
    }

    // Check current stock validation
    if (Number(warehouseStatus?.warehouse_status) === 1 && form.variants.length === 0) {
      const currentStock = parseFloat(form.current_stock) || 0;
      const totalWarehouseQty = calculateTotalWarehouseQty();
      
      if (totalWarehouseQty > currentStock) {
        toast.error(`Total warehouse quantity (${totalWarehouseQty}) cannot exceed current stock (${currentStock})`);
        return;
      }
      
      // Check for duplicate warehouses
      const selectedWarehouseIds = warehouseStocks
        .filter(stock => stock.warehouse_id !== null)
        .map(stock => stock.warehouse_id as number);
      const uniqueWarehouseIds = new Set(selectedWarehouseIds);
      if (selectedWarehouseIds.length !== uniqueWarehouseIds.size) {
        toast.error("Duplicate warehouses are not allowed. Please remove duplicate warehouse entries.");
        return;
      }
    }

    if (form.flash_deal_id) {
      if (!form.flash_deal_price || !form.discount_type) {
        toast.error(
          "Flash deal price and discount type are required when flash deal is selected.",
        );
        return;
      }
    }
    if (form.shipping_type === "flat_rate" && !form.flat_shipping_cost) {
      toast.error("Shipping cost is required when Flat Rate is selected.");
      return;
    }
    
    setSubmitting(true);
    try {
      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("code", form.code);
      formData.append("barcode", form.barcode || "");
      formData.append("category_id", String(form.category_id) || "");
      formData.append("sub_category_id", String(form.sub_category_id) || "");

      formData.append(
        "child_category_id",
        form.child_category_id ? String(form.child_category_id) : "",
      );
      formData.append("brand_id", form.brand_id ? String(form.brand_id) : "");
      formData.append("admin_price", form.admin_price || "0");
      formData.append("customer_price", form.customer_price || "0");
      formData.append("discount", String(form.discount || "0"));
      formData.append(
        "regular_discount_type",
        form.regular_discount_type || "",
      );
      formData.append("unit", form.unit || "");
      formData.append("min_qty", String(form.min_qty || "1"));
      formData.append("sku", form.sku || "");
      formData.append("published", buttonValue || "1");
      formData.append("video_provider", form.video_provider || "");
      formData.append("video_link", form.video_link || "");
      formData.append("description", form.description || "");
      formData.append(
        "low_stock_quantity",
        String(form.low_stock_quantity || "1"),
      );
      formData.append("shipping_days", form.shipping_days || "");
      formData.append("shipping_type", form.shipping_type);

      formData.append("flat_shipping_cost", form.flat_shipping_cost || "0");
      formData.append("stock_visibility_state", form.stock_visibility_state);
      formData.append("cash_on_delivery", String(form.cash_on_delivery));
      formData.append("todays_deal", String(form.todays_deal));
      formData.append("featured", String(form.featured));
      formData.append("refundable", String(form.refundable));
      formData.append("warranty", String(form.warranty));
      formData.append(
        "is_quantity_multiplied",
        String(form.is_quantity_multiplied),
      );
      formData.append(
        "flash_deal_id",
        form.flash_deal_id ? String(form.flash_deal_id) : "",
      );
      formData.append("flash_deal_price", form.flash_deal_price || "");
      formData.append("discount_type", form.discount_type || "");
      formData.append("current_stock", String(form.current_stock || "0"));

      // Add warehouse stocks for main product (if no variants)
      if (form.variants.length === 0 && Number(warehouseStatus?.warehouse_status) === 1) {
        formData.append(
          "warehouse_stocks",
          JSON.stringify(warehouseStocks.filter(stock => stock.warehouse_id !== null && stock.qty !== ""))
        );
      }

      if (
        form.discount_date_range?.startDate &&
        form.discount_date_range?.endDate
      ) {
        const rangeData = {
          from: form.discount_date_range?.startDate?.toISOString(),
          to: form.discount_date_range?.endDate?.toISOString(),
        };
        formData.append("discount_date_range", JSON.stringify(rangeData));
      }

      form.images.forEach((imgObj, index) => {
        if (imgObj.file) {
          formData.append(`images[${index}]`, imgObj.file);
        } else if (imgObj.deleted && imgObj.originalPreview) {
          formData.append(
            `deleted_images[${index}]`,
            imgObj.originalPreview?.split("/uploads/")[1],
          );
        }
      });

      form.variants.forEach((variant: Variant, index: number) => {
        if (variant.img) {
          formData.append(`variants[${index}][image]`, variant.img);
        } else if (variant.deleted && variant.originalImgPreview) {
          formData.append(
            `variants[${index}][deleted_image]`,
            variant.originalImgPreview?.split("/uploads/")[1],
          );
        }

        if (variant.id) {
          formData.append(`variants[${index}][id]`, String(variant.id));
        }
        if (variant.item_id) {
          formData.append(`variants[${index}][item_id]`, String(variant.item_id));
        }

        formData.append(
          `variants[${index}][color_id]`,
          String(variant.color_id),
        );
        formData.append(
          `variants[${index}][size_id]`,
          variant.size_id ? String(variant.size_id) : "",
        );
        formData.append(`variants[${index}][color_name]`, variant.color_name);
        formData.append(`variants[${index}][size_name]`, variant.size_name);
        formData.append(
          `variants[${index}][customer_price]`,
          variant.customer_price || "0",
        );
        formData.append(
          `variants[${index}][admin_price]`,
          variant.admin_price || "0",
        );
        formData.append(`variants[${index}][qty]`, variant.qty || "0");

        // Add warehouse stocks for variant if warehouse is enabled
        if (Number(warehouseStatus?.warehouse_status) === 1 && variant.warehouse_stocks) {
          formData.append(
            `variants[${index}][warehouse_stocks]`,
            JSON.stringify(variant.warehouse_stocks)
          );
        }

        formData.append(`variants[${index}][sku]`, variant.sku);
      });

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/products/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
          body: formData,
        },
      );

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(
          `Failed to update product: ${res.status} - ${errorText}`,
        );
      }

      const result = await res.json();
      toast.success("Product updated successfully!");
      console.log("Server response:", result);
    } catch (err: any) {
      console.error("Error updating product:", err);
      toast.error(`Error: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Render warehouse management section for main product (when no variants)
  const renderWarehouseManagement = () => {
    if (Number(warehouseStatus?.warehouse_status) === 1 && form.variants.length === 0) {
      // Helper function to get available warehouses for a specific row
      const getAvailableWarehousesForRow = (currentIndex: number, currentWarehouseId: number | null) => {
        // Get all selected warehouse IDs except the current row
        const selectedWarehouseIds = warehouseStocks
          .filter((_, index) => index !== currentIndex)
          .map(stock => stock.warehouse_id)
          .filter(id => id !== null);
        
        // Filter warehouses: show either unselected ones or the current one
        return warehouses.filter(warehouse => 
          !selectedWarehouseIds.includes(warehouse.value) || 
          warehouse.value === currentWarehouseId
        );
      };

      return (
        <div className="card">
          <div className="card-header">
            <h5 className="mb-0 h6 text-primary fw-bold">
              Warehouse Stock Management
            </h5>
            <small className="text-muted">
              Current Stock: {form.current_stock || 0} | 
              Warehouse Total: {calculateTotalWarehouseQty()} |
              Remaining: {(parseFloat(form.current_stock) || 0) - calculateTotalWarehouseQty()}
            </small>
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-bordered mb-0">
                <thead>
                  <tr>
                    <th style={{ width: "60%" }}>Warehouse</th>
                    <th style={{ width: "30%" }}>Qty</th>
                    <th style={{ width: "10%" }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-success"
                        onClick={addWarehouseRow}
                        disabled={!form.current_stock || parseFloat(form.current_stock) <= 0}
                      >
                        Add
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {warehouseStocks?.map((row, index) => (
                    <tr key={index}>
                      <td style={{ width: "60%", padding: "0.5rem" }}>
                        <SelectField
                          name={`warehouse_${index}`}
                          options={getAvailableWarehousesForRow(index, row.warehouse_id)}
                          value={warehouses.find((w) => Number(w.value) === Number(row.warehouse_id)) || null}
                          onChange={(selected) =>
                            updateWarehouseRow(index, "warehouse_id", selected ? Number(selected.value) : null)
                          }
                          placeholder="Select"
                          isClearable
                          inputCol={12}
                          isDisabled={!form.current_stock || parseFloat(form.current_stock) <= 0}
                        />
                      </td>
                      <td style={{ width: "30%", padding: "0.5rem" }}>
                        <input
                          type="number"
                          className="form-control"
                          min={0}
                          max={(parseFloat(form.current_stock) || 0) - calculateTotalWarehouseQty() + (parseFloat(row.qty) || 0)}
                          value={row.qty}
                          onChange={(e) => updateWarehouseRow(index, "qty", e.target.value)}
                          placeholder="Quantity"
                          style={{ 
                            width: "100%",
                            border: "1px solid #dee2e6",
                            borderRadius: "0.25rem"
                          }}
                          disabled={!form.current_stock || parseFloat(form.current_stock) <= 0 || !row.warehouse_id}
                          onWheel={handleNumberInputWheel}
                        />
                      </td>
                      <td style={{ width: "10%", padding: "0.5rem" }} className="text-center align-middle">
                        {warehouseStocks.length > 1 && (
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => removeWarehouseRow(index)}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // Render variants table with warehouse columns
  const renderVariantsTable = () => {
    if (generateVariants.length === 0) return null;

    if (Number(warehouseStatus?.warehouse_status) === 1) {
      return (
        <div className='mt-4'>
          <h6 className='fw-bold mb-2'>Generated Variations</h6>
          <div className='table-responsive'>
            <table className='table table-bordered mb-0'>
              <thead>
                <tr>
                  <th>Variations</th>
                  <th>Price</th>
                  {/* Warehouse headers */}
                  {warehouses?.map((warehouse) => (
                    <th key={warehouse.value}>
                      {warehouse.label} Qty
                    </th>
                  ))}
                  <th>Total Qty</th>
                  <th>Image</th>
                </tr>
              </thead>
              <tbody>
                {generateVariants?.map((variant, index) => {
                  const color = variant.color_name;
                  const size = variant.size_name;
                  const currentVariant = form.variants[index] || variant;

                  return (
                    <tr
                      key={`${variant.color_id}-${
                        variant.size_id || "no-size"
                      }`}>
                      <td>
                        {color}
                        {size ? ` - ${size}` : ""}
                      </td>
                      <td>
                        <input
                          type='number'
                          className='form-control'
                          value={
                            currentVariant.customer_price ?? ""
                          }
                          onChange={(e) => {
                            const updated = {
                              ...currentVariant,
                              customer_price: e.target.value,
                            };
                            const newVariants = [...form.variants];
                            newVariants[index] = {
                              ...variant,
                              ...updated,
                            };
                            setForm((prev) => ({
                              ...prev,
                              variants: newVariants,
                            }));
                          }}
                          placeholder='Price'
                          onWheel={handleNumberInputWheel}
                        />
                      </td>
                      
                      {/* Warehouse quantity inputs */}
                      {warehouses?.map((warehouse) => {
                        const warehouseStock = currentVariant?.warehouse_stocks?.find(
                          (stock) => Number(stock.warehouse_id) === Number(warehouse.value)
                        );
                        const qtyValue = warehouseStock?.qty || "";
                        return (
                          <td key={warehouse.value}>
                            <input
                              type='number'
                              className='form-control'
                              value={qtyValue}
                              onChange={(e) =>
                                updateVariantWarehouseStock(
                                  index,
                                  warehouse.value,
                                  e.target.value
                                )
                              }
                              placeholder='Qty'
                              onWheel={handleNumberInputWheel}
                            />
                          </td>
                        );
                      })}

                      {/* Total Quantity (auto-calculated and read-only) */}
                      <td>
                        <input
                          type='number'
                          className='form-control'
                          value={currentVariant.qty ?? ""}
                          onChange={(e) => {
                            const updated = {
                              ...currentVariant,
                              qty: e.target.value,
                            };
                            const newVariants = [...form.variants];
                            newVariants[index] = {
                              ...variant,
                              ...updated,
                            };
                            setForm((prev) => ({
                              ...prev,
                              variants: newVariants,
                            }));
                          }}
                          placeholder='Total Qty'
                          onWheel={handleNumberInputWheel}
                          readOnly={Number(warehouseStatus?.warehouse_status) === 1}
                          style={{
                            backgroundColor: Number(warehouseStatus?.warehouse_status) === 1 
                              ? '#f8f9fa' 
                              : 'white',
                            cursor: Number(warehouseStatus?.warehouse_status) === 1 
                              ? 'not-allowed' 
                              : 'text'
                          }}
                        />
                      </td>

                      <td>
                        {currentVariant.imgPreview ? (
                          <div
                            style={{
                              position: "relative",
                              display: "inline-block",
                            }}>
                            <img
                              src={currentVariant.imgPreview}
                              alt='Preview'
                              style={{
                                width: 40,
                                height: 40,
                                objectFit: "cover",
                                borderRadius: 4,
                              }}
                            />
                            <button
                              type='button'
                              onClick={() =>
                                removeVariantImage(index)
                              }
                              title='Remove'
                              style={{
                                position: "absolute",
                                top: -6,
                                right: -6,
                                background: "rgba(0,0,0,0.6)",
                                border: "none",
                                padding: 4,
                                borderRadius: 6,
                                color: "#fff",
                              }}>
                              <Trash2 size={12} />
                            </button>
                            <label
                              title='Replace'
                              style={{
                                position: "absolute",
                                top: -6,
                                left: -6,
                                background: "rgba(255,255,255,0.9)",
                                padding: 4,
                                borderRadius: 6,
                                cursor: "pointer",
                              }}>
                              <input
                                type='file'
                                accept='image/*'
                                className='d-none'
                                onChange={(e) =>
                                  handleVariantFileSelect(
                                    index,
                                    e,
                                  )
                                }
                              />
                              <RefreshCw size={12} />
                            </label>
                          </div>
                        ) : (
                          <label
                            title='Upload'
                            style={{
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                            }}>
                            <input
                              type='file'
                              accept='image/*'
                              className='d-none'
                              onChange={(e) =>
                                handleVariantFileSelect(
                                  index,
                                  e,
                                )
                              }
                            />
                            <UploadCloud size={16} />
                          </label>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      );
    } else {
      return (
        <div className='mt-4'>
          <h6 className='fw-bold mb-2'>Generated Variations</h6>
          <div className='table-responsive'>
            <table className='table table-bordered mb-0'>
              <thead>
                <tr>
                  <th>Variations</th>
                  <th>Price</th>
                  <th>Admin Price</th>
                  <th>Quantity</th>
                  <th>Image</th>
                </tr>
              </thead>
              <tbody>
                {generateVariants?.map((variant, index) => {
                  const color = variant.color_name;
                  const size = variant.size_name;
                  const currentVariant = form.variants[index] || variant;
                  
                  return (
                    <tr
                      key={`${variant.color_id}-${
                        variant.size_id || "no-size"
                      }`}>
                      <td>
                        {color}
                        {size ? ` - ${size}` : ""}
                      </td>
                      <td>
                        <input
                          type='number'
                          className='form-control'
                          value={
                            currentVariant.customer_price ?? ""
                          }
                          onChange={(e) => {
                            const updated = {
                              ...currentVariant,
                              customer_price: e.target.value,
                            };
                            const newVariants = [...form.variants];
                            newVariants[index] = {
                              ...variant,
                              ...updated,
                            };
                            setForm((prev) => ({
                              ...prev,
                              variants: newVariants,
                            }));
                          }}
                          placeholder='Price'
                          onWheel={handleNumberInputWheel}
                        />
                      </td>
                      <td>
                        <input
                          type='number'
                          className='form-control'
                          value={
                            currentVariant.admin_price ??
                            ""
                          }
                          onChange={(e) => {
                            const updated = {
                              ...currentVariant,
                              admin_price: e.target.value,
                            };
                            const newVariants = [...form.variants];
                            newVariants[index] = {
                              ...variant,
                              ...updated,
                            };
                            setForm((prev) => ({
                              ...prev,
                              variants: newVariants,
                            }));
                          }}
                          placeholder='Seller Price'
                          onWheel={handleNumberInputWheel}
                        />
                      </td>
                      <td>
                        <input
                          type='number'
                          className='form-control'
                          value={
                            currentVariant.qty ?? ""
                          }
                          onChange={(e) => {
                            const updated = {
                              ...currentVariant,
                              qty: e.target.value,
                            };
                            const newVariants = [...form.variants];
                            newVariants[index] = {
                              ...variant,
                              ...updated,
                            };
                            setForm((prev) => ({
                              ...prev,
                              variants: newVariants,
                            }));
                          }}
                          placeholder='Qty'
                          onWheel={handleNumberInputWheel}
                        />
                      </td>
                      <td>
                        {currentVariant.imgPreview ? (
                          <div
                            style={{
                              position: "relative",
                              display: "inline-block",
                            }}>
                            <img
                              src={currentVariant.imgPreview}
                              alt='Preview'
                              style={{
                                width: 40,
                                height: 40,
                                objectFit: "cover",
                                borderRadius: 4,
                              }}
                            />
                            <button
                              type='button'
                              onClick={() =>
                                removeVariantImage(index)
                              }
                              title='Remove'
                              style={{
                                position: "absolute",
                                top: -6,
                                right: -6,
                                background: "rgba(0,0,0,0.6)",
                                border: "none",
                                padding: 4,
                                borderRadius: 6,
                                color: "#fff",
                              }}>
                              <Trash2 size={12} />
                            </button>
                            <label
                              title='Replace'
                              style={{
                                position: "absolute",
                                top: -6,
                                left: -6,
                                background: "rgba(255,255,255,0.9)",
                                padding: 4,
                                borderRadius: 6,
                                cursor: "pointer",
                              }}>
                              <input
                                type='file'
                                accept='image/*'
                                className='d-none'
                                onChange={(e) =>
                                  handleVariantFileSelect(
                                    index,
                                    e,
                                  )
                                }
                              />
                              <RefreshCw size={12} />
                            </label>
                          </div>
                        ) : (
                          <label
                            title='Upload'
                            style={{
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                            }}>
                            <input
                              type='file'
                              accept='image/*'
                              className='d-none'
                              onChange={(e) =>
                                handleVariantFileSelect(
                                  index,
                                  e,
                                )
                              }
                            />
                            <UploadCloud size={16} />
                          </label>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      );
    }
  };

  return (
    <>
      {dataLoading ? (
        <div>Loading product data...</div>
      ) : (
        <>
          <h2 className='text-2xl font-bold mb-4'>Edit Product</h2>
          <div className='page-content mx-0'>
            <form onSubmit={onSubmit} className='' id='choice_form'>
              <div className='row gutters-5'>
                <div className='col-lg-8'>
                  <input type='hidden' name='added_by' value='seller' />
                  <div className='card'>
                    <div className='card-header'>
                      <h5 className='mb-0 h6 text-primary fw-bold'>
                        Product Information
                      </h5>
                    </div>
                    <div className='card-body'>
                      <InputField
                        label='Product Name'
                        name='name'
                        value={form.name}
                        onChange={handleChange}
                        required
                        labelCol={3}
                        inputCol={8}
                      />
                      <InputField
                        label='Product Code'
                        name='code'
                        value={form.code}
                        onChange={handleChange}
                        required
                        labelCol={3}
                        inputCol={8}
                      />
                      <SelectField
                        label='Category'
                        name='category_id'
                        options={categories}
                        value={
                          categories.find(
                            (cat: any) => cat.value === form.category_id,
                          ) || null
                        }
                        onChange={async (selectedOption) => {
                          const newCategoryId = selectedOption
                            ? Number(selectedOption.value)
                            : null;
                          setForm((prev) => ({
                            ...prev,
                            category_id: newCategoryId,
                            sub_category_id: null,
                            child_category_id: null,
                          }));
                          setSubCategories([]);
                          setChildCategories([]);
                          await fetchSubCategories(newCategoryId);
                        }}
                        placeholder='Nothing Selected'
                        isClearable
                        required
                        labelCol={3}
                        inputCol={8}
                      />
                      <SelectField
                        label='Sub Category'
                        name='sub_category_id'
                        options={subCategories}
                        value={
                          subCategories.find(
                            (cat: any) => cat.value === form.sub_category_id,
                          ) || null
                        }
                        onChange={async (selectedOption) => {
                          const newSubCategoryId = selectedOption
                            ? Number(selectedOption.value)
                            : null;
                          setForm((prev) => ({
                            ...prev,
                            sub_category_id: newSubCategoryId,
                            child_category_id: null,
                          }));
                          setChildCategories([]);
                          await fetchChildCategories(newSubCategoryId);
                        }}
                        placeholder='Nothing Selected'
                        isClearable
                        required
                        labelCol={3}
                        inputCol={8}
                      />
                      <SelectField
                        label='Child Category'
                        name='child_category_id'
                        options={childCategories}
                        value={
                          childCategories.find(
                            (cat: any) => cat.value === form.child_category_id,
                          ) || null
                        }
                        onChange={(selectedOption) =>
                          setForm((prev) => ({
                            ...prev,
                            child_category_id: selectedOption
                              ? Number(selectedOption.value)
                              : null,
                          }))
                        }
                        placeholder='Nothing Selected'
                        isClearable
                        required
                        labelCol={3}
                        inputCol={8}
                      />
                      <SelectField
                        label='Brand Name'
                        name='brand_id'
                        options={brands}
                        value={
                          brands.find((d: any) => d.value === form.brand_id) ||
                          null
                        }
                        onChange={(selectedOption) =>
                          setForm((prev) => ({
                            ...prev,
                            brand_id: selectedOption
                              ? Number(selectedOption.value)
                              : null,
                          }))
                        }
                        placeholder='Nothing Selected'
                        isClearable
                        required
                        labelCol={3}
                        inputCol={8}
                      />
                      <InputField
                        label='Barcode'
                        name='barcode'
                        value={form.barcode}
                        onChange={handleChange}
                        labelCol={3}
                        inputCol={8}
                      />
                    </div>
                  </div>

                  <div className='card'>
                    <div className='card-header'>
                      <h5 className='mb-0 h6 text-primary fw-bold'>
                        Product Variation
                      </h5>
                    </div>
                    <div className='card-body'>
                      <SelectField
                        label='Color'
                        name='color_id'
                        options={colors}
                        value={colors.filter((d: any) =>
                          form.color_id?.includes(d.value),
                        )}
                        onChange={(selectedOptions) => {
                          const newColorIds = selectedOptions
                            ? (selectedOptions as any[]).map((opt) => opt.value)
                            : [];
                          setForm((prev) => {
                            const newForm = { ...prev, color_id: newColorIds };
                            const newVariants = generateVariantsFunc(
                              newColorIds,
                              newForm.size_id,
                              colors,
                              sizes,
                              warehouses,
                            );
                            const mergedVariants = newVariants?.map((v) => {
                              const existing = prev.variants.find(
                                (e) =>
                                  e.color_id === v.color_id &&
                                  e.size_id === v.size_id,
                              );
                              return existing ? { ...v, ...existing } : v;
                            });
                            return { ...newForm, variants: mergedVariants };
                          });
                        }}
                        placeholder='Nothing Selected'
                        isClearable
                        labelCol={3}
                        inputCol={8}
                        isMulti={true}
                      />

                      <SelectField
                        label='Size'
                        name='size_id'
                        options={sizes}
                        value={sizes.filter((d: any) =>
                          form.size_id?.includes(d.value),
                        )}
                        onChange={(selectedOptions) => {
                          const newSizeIds = selectedOptions
                            ? (selectedOptions as any[]).map((opt) => opt.value)
                            : [];
                          setForm((prev) => {
                            const newForm = { ...prev, size_id: newSizeIds };
                            const newVariants = generateVariantsFunc(
                              newForm.color_id,
                              newSizeIds,
                              colors,
                              sizes,
                              warehouses,
                            );
                            const mergedVariants = newVariants.map((v) => {
                              const existing = prev.variants.find(
                                (e) =>
                                  e.color_id === v.color_id &&
                                  e.size_id === v.size_id,
                              );
                              return existing ? { ...v, ...existing } : v;
                            });
                            return { ...newForm, variants: mergedVariants };
                          });
                        }}
                        placeholder='Nothing Selected'
                        isClearable
                        isMulti={true}
                        labelCol={3}
                        inputCol={8}
                      />

                      <div>
                        <p>
                          Choose the attributes of this product and then input
                          values of each attribute
                        </p>
                      </div>

                      {renderVariantsTable()}

                      <div
                        className='customer_choice_options'
                        id='customer_choice_options'></div>
                    </div>
                  </div>

                  <div className='card'>
                    <div className='card-header'>
                      <h5 className='mb-0 h6 text-primary fw-bold'>
                        Product price + stock
                      </h5>
                    </div>
                    <div className='card-body'>
                      {form.color_id?.length == 0 &&
                        form.size_id?.length == 0 && (
                          <>
                            <InputField
                              label='Seller Price'
                              name='admin_price'
                              type='number'
                              value={form.admin_price}
                              onChange={handleChange}
                              required
                              min={0}
                              step={0.01}
                              lang='en'
                              placeholder='Seller Price'
                              labelCol={3}
                              inputCol={8}
                              onWheel={handleNumberInputWheel}
                            />
                            <InputField
                              label='Price'
                              name='customer_price'
                              type='number'
                              value={form.customer_price}
                              onChange={handleChange}
                              required
                              min={0}
                              step={0.01}
                              lang='en'
                              placeholder='Price'
                              labelCol={3}
                              inputCol={8}
                              onWheel={handleNumberInputWheel}
                            />
                          </>
                        )}

                      <DateRangePicker
                        label='Discount Date Range'
                        name='discount_date_range'
                        value={
                          form.discount_date_range || {
                            startDate: null,
                            endDate: null,
                            key: "selection",
                          }
                        }
                        onChange={(range) =>
                          setForm((prev) => ({
                            ...prev,
                            discount_date_range: range || {
                              startDate: null,
                              endDate: null,
                              key: "selection",
                            },
                          }))
                        }
                        labelCol={3}
                        inputCol={8}
                        isReset
                      />

                      <InputField
                        label='Discount'
                        name='discount'
                        type='number'
                        value={form.discount}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            discount: e.target.value,
                          }))
                        }
                        min={0}
                        step={0.01}
                        lang='en'
                        placeholder='Discount'
                        labelCol={3}
                        inputCol={5}
                        onWheel={handleNumberInputWheel}>
                        <div className='col-md-3'>
                          <select
                            className='form-control aiz-selectpicker'
                            name='regular_discount_type'
                            value={form.regular_discount_type}
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                regular_discount_type: e.target.value,
                              }))
                            }>
                            <option value='flat'>Flat</option>
                            <option value='percent'>Percent</option>
                          </select>
                        </div>
                      </InputField>

                      {form.color_id?.length == 0 &&
                        form.size_id?.length == 0 && (
                          <div id='show-hide-div'>
                            <InputField
                              label='Quantity'
                              name='current_stock'
                              type='number'
                              value={form.current_stock}
                              onChange={handleChange}
                              required
                              min={0}
                              step={0.01}
                              lang='en'
                              placeholder='Quantity'
                              labelCol={3}
                              inputCol={6}
                              onWheel={handleNumberInputWheel}
                            />
                          </div>
                        )}

                      <br />

                      <SelectField
                        label='Unit'
                        name='unit'
                        options={units}
                        value={units.find((d) => d.label === form.unit) || null}
                        onChange={(selectedOption) =>
                          setForm((prev) => ({
                            ...prev,
                            unit: selectedOption ? selectedOption.label : null,
                          }))
                        }
                        placeholder='Nothing Selected'
                        isClearable
                        required
                        labelCol={3}
                        inputCol={8}
                      />

                      <InputField
                        label='Minimum Quantity'
                        name='min_qty'
                        type='number'
                        value={form.min_qty}
                        onChange={handleChange}
                        required
                        min={0}
                        step={0.01}
                        lang='en'
                        placeholder='Minimum Quantity'
                        labelCol={3}
                        inputCol={8}
                        onWheel={handleNumberInputWheel}
                      />

                      <InputField
                        label='SKU'
                        name='sku'
                        value={form.sku}
                        onChange={handleChange}
                        labelCol={3}
                        inputCol={8}
                      />
                      <div
                        className='sku_combination'
                        id='sku_combination'></div>
                    </div>
                  </div>

                  <div className='card'>
                    <div className='card-header'>
                      <h5 className='mb-0 h6 text-primary fw-bold'>
                        Product Videos
                      </h5>
                    </div>
                    <div className='card-body'>
                      <SelectField
                        label='Video Provider'
                        name='video_provider'
                        options={[
                          { value: "youtube", label: "Youtube" },
                          { value: "dailymotion", label: "Dailymotion" },
                          { value: "vimeo", label: "Vimeo" },
                        ]}
                        value={
                          form.video_provider
                            ? {
                                value: form.video_provider,
                                label:
                                  form.video_provider.charAt(0).toUpperCase() +
                                  form.video_provider.slice(1),
                              }
                            : null
                        }
                        onChange={(selectedOption) =>
                          setForm((prev) => ({
                            ...prev,
                            video_provider: selectedOption
                              ? selectedOption.value
                              : null,
                          }))
                        }
                        placeholder='Nothing Selected'
                        isClearable
                        labelCol={3}
                        inputCol={8}
                      />

                      <InputField
                        label='Video Link'
                        name='video_link'
                        value={form.video_link}
                        onChange={handleChange}
                        type='url'
                        labelCol={3}
                        inputCol={8}
                      />
                    </div>
                  </div>

                  <div className='card shadow-sm p-3 mb-4'>
                    <div className='card-body'>
                      <h5 className='text-primary fw-bold mb-2 h6'>
                        Product Images & Size Chart
                      </h5>
                      <p className='text-muted small mb-4'>
                        Upload between 1 to 5 images <br />
                        <span className='text-danger'>
                          (Every image can't be bigger than 2400px × 2400px)
                        </span>
                      </p>

                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={async (e) => {
                          e.preventDefault();
                          if (e.dataTransfer?.files?.length) {
                            await handleProductDrop(e.dataTransfer.files);
                          }
                        }}
                        className='p-3 border rounded'
                        style={{ background: "#fafafa" }}>
                        <div className='mb-2 text-muted small'>
                          Drag & drop images here or click any slot to select.
                          Max 5
                        </div>
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns:
                              "repeat(auto-fill, minmax(140px, 1fr))",
                            gap: 12,
                            alignItems: "start",
                          }}>
                          {form.images.map((imgObj, index) => (
                            <div
                              key={index}
                              className='position-relative'
                              style={{
                                minHeight: 140,
                                borderRadius: 8,
                                overflow: "hidden",
                                background: "#fff",
                                border: "1px solid #e6e6e6",
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "center",
                                alignItems: "center",
                                padding: 8,
                              }}>
                              {imgObj.preview ? (
                                <>
                                  <div
                                    style={{
                                      position: "relative",
                                      display: "inline-block",
                                      width: "100%",
                                    }}>
                                    <img
                                      src={imgObj.preview}
                                      alt={`Image ${index + 1}`}
                                      style={{
                                        width: "100%",
                                        height: 100,
                                        objectFit: "cover",
                                        borderRadius: 6,
                                      }}
                                    />
                                    <button
                                      type='button'
                                      onClick={() =>
                                        handleRemoveProductImage(index)
                                      }
                                      title='Remove'
                                      style={{
                                        position: "absolute",
                                        top: 8,
                                        right: 8,
                                        background: "rgba(0,0,0,0.6)",
                                        border: "none",
                                        padding: 6,
                                        borderRadius: 6,
                                        color: "#fff",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                      }}>
                                      <Trash2 size={14} />
                                    </button>
                                    <label
                                      title='Replace'
                                      style={{
                                        position: "absolute",
                                        top: 8,
                                        left: 8,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        background: "rgba(255,255,255,0.9)",
                                        borderRadius: 6,
                                        padding: 4,
                                        cursor: "pointer",
                                      }}>
                                      <input
                                        type='file'
                                        accept='image/*'
                                        className='d-none'
                                        onChange={(e) =>
                                          handleProductFileSelect(index, e)
                                        }
                                      />
                                      <RefreshCw size={14} />
                                    </label>
                                  </div>
                                  <small
                                    style={{
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                      whiteSpace: "nowrap",
                                      maxWidth: "100%",
                                      display: "block",
                                      marginTop: 8,
                                    }}>
                                    {(imgObj?.file as File)?.name}
                                  </small>
                                </>
                              ) : (
                                <label
                                  className='w-100 h-100 text-center m-0 p-2 d-flex flex-column justify-content-center align-items-center'
                                  style={{ cursor: "pointer" }}>
                                  <input
                                    type='file'
                                    accept='image/*'
                                    className='d-none'
                                    onChange={(e) =>
                                      handleProductFileSelect(index, e)
                                    }
                                  />
                                  <UploadCloud
                                    size={28}
                                    className='text-muted'
                                  />
                                  <div className='small text-muted mt-1'>
                                    {index === 0
                                      ? "Add Cover"
                                      : `Add Image ${index + 1}`}
                                  </div>
                                </label>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className='card'>
                    <div className='card-header'>
                      <h5 className='mb-0 h6 text-primary fw-bold'>
                        Product Description
                      </h5>
                    </div>
                    <div className='card-body'>
                      <div className='card'>
                        <div className='card-header'>
                          <h5>Text Editor</h5>
                        </div>
                        <div className='card-body'>
                          <TextEditor
                            content={form.description || ""}
                            onUpdate={(value) =>
                              setForm((prev) => ({
                                ...prev,
                                description: value,
                              }))
                            }
                            placeholder='Write your post...'
                          />
                        </div>

                        <div className='col-12 py-5'>
                          <div className='mar-all text-center mb-2'>
                            <button
                              type='submit'
                              name='button'
                              value='0'
                              className='btn btn-warning mr-2'
                              disabled={submitting}>
                              {submitting ? "Saving..." : "Save & Unpublish"}
                            </button>

                            <button
                              type='submit'
                              name='button'
                              value='1'
                              className='btn btn-primary mr-2'
                              disabled={submitting}>
                              {submitting ? "Saving..." : "Save & Publish"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className='col-lg-4'>
                  {/* Warehouse Management for main product (when no variants) */}
                  {renderWarehouseManagement()}

                  <div className='card'>
                    <div className='card-header'>
                      <h5 className='mb-0 h6 text-primary fw-bold'>
                        Low Stock Quantity Warning
                      </h5>
                    </div>
                    <div className='card-body'>
                      <InputField
                        label='Quantity'
                        name='low_stock_quantity'
                        type='number'
                        value={form.low_stock_quantity}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            low_stock_quantity: e.target.value,
                          }))
                        }
                        min={1}
                        step={1}
                        labelCol={12}
                        inputCol={12}
                        onWheel={handleNumberInputWheel}
                      />
                    </div>
                  </div>

                  <div className='card d-none'>
                    <div className='card-header'>
                      <h5 className='mb-0 h6 text-primary fw-bold'>
                        Stock Visibility State
                      </h5>
                    </div>

                    <div className='card-body'>
                      <RadioToggleGroup
                        options={[
                          {
                            label: "Show Stock Quantity",
                            value: "quantity",
                            name: "stock_visibility_state",
                          },
                          {
                            label: "Show Stock With Text Only",
                            value: "text",
                            name: "stock_visibility_state",
                          },
                          {
                            label: "Hide Stock",
                            value: "hide",
                            name: "stock_visibility_state",
                          },
                        ]}
                        selectedValue={form.stock_visibility_state}
                        onChange={(name, value) =>
                          setForm((prev) => ({ ...prev, [name]: value }))
                        }
                      />
                    </div>
                  </div>

                  <div className='card'>
                    <div className='card-header'>
                      <h5 className='mb-0 h6 text-primary fw-bold'>
                        Cash On Delivery
                      </h5>
                    </div>
                    <div className='card-body'>
                      <SwitchToggle
                        label='Status'
                        name='cash_on_delivery'
                        value={form.cash_on_delivery === 1}
                        onChange={(checked) =>
                          setForm({
                            ...form,
                            cash_on_delivery: checked ? 1 : 0,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className='card'>
                    <div className='card-header'>
                      <h5 className='mb-0 h6 text-primary fw-bold'>Featured</h5>
                    </div>
                    <div className='card-body'>
                      <SwitchToggle
                        label='Status'
                        name='featured'
                        value={form.featured === 1}
                        onChange={(checked) =>
                          setForm({
                            ...form,
                            featured: checked ? 1 : 0,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className='card'>
                    <div className='card-header'>
                      <h5 className='mb-0 h6 text-primary fw-bold'>
                        Todays Deal
                      </h5>
                    </div>
                    <div className='card-body'>
                      <SwitchToggle
                        label='Status'
                        name='todays_deal'
                        value={form.todays_deal === 1}
                        onChange={(checked) =>
                          setForm({
                            ...form,
                            todays_deal: checked ? 1 : 0,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className='card'>
                    <div className='card-header'>
                      <h5 className='mb-0 h6 text-primary fw-bold'>
                        Flash Deal
                      </h5>
                    </div>
                    <div className='card-body'>
                      <div className='mb-3'>
                        <SelectField
                          label='Add to flash'
                          name='flash_deal_id'
                          options={flashDeals}
                          value={
                            flashDeals.find(
                              (d: any) => d.value === form.flash_deal_id,
                            ) || null
                          }
                          onChange={(selectedOption) =>
                            setForm((prev) => ({
                              ...prev,
                              flash_deal_id: selectedOption
                                ? Number(selectedOption.value)
                                : null,
                            }))
                          }
                          placeholder='Nothing Selected'
                          isClearable
                          labelCol={12}
                          inputCol={12}
                        />

                        <InputField
                          label='Flash Deal Price'
                          name='flash_deal_price'
                          type='number'
                          value={form.flash_deal_price}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              flash_deal_price: e.target.value,
                            }))
                          }
                          min={1}
                          step={1}
                          labelCol={12}
                          inputCol={12}
                          onWheel={handleNumberInputWheel}
                        />

                        <label className='mt-2' htmlFor='name'>
                          Discount Type
                        </label>

                        <select
                          className='form-control aiz-selectpicker'
                          name='discount_type'
                          value={form.discount_type}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              discount_type: e.target.value,
                            }))
                          }>
                          <option value=''>Choose Discount Type</option>
                          <option value='percent'>Percent</option>
                          <option value='flat'>Flat</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  
                  <div className='card'>
                    <div className='card-header'>
                      <h5 className='mb-0 h6 text-primary fw-bold'>
                        Estimate Shipping Time
                      </h5>
                    </div>
                    <div className='card-body'>
                      <div className='form-group mb-3'>
                        <div className='input-group'>
                          <InputField
                            label='Shipping Days'
                            name='shipping_days'
                            type='text'
                            value={form.shipping_days}
                            onChange={handleChange}
                            min={1}
                            step={1}
                            labelCol={12}
                            inputCol={12}
                            onWheel={handleNumberInputWheel}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className='card'>
                    <div className='card-header'>
                      <h5 className='mb-0 h6 text-primary fw-bold'>
                        Shipping Configuration
                      </h5>
                    </div>

                    <div className='card-body'>
                      <div className='form-group row'>
                        <SwitchToggle
                          label='Free Shipping'
                          name='shipping_type'
                          value={form.shipping_type === "free_shipping"}
                          onChange={(checked) =>
                            setForm({
                              ...form,
                              shipping_type: checked
                                ? "free_shipping"
                                : "flat_rate",
                            })
                          }
                        />
                      </div>

                      <div className='form-group row'>
                        <SwitchToggle
                          label='Flat Rate'
                          name='shipping_type'
                          value={form.shipping_type === "flat_rate"}
                          onChange={(checked) =>
                            setForm({
                              ...form,
                              shipping_type: checked
                                ? "flat_rate"
                                : "free_shipping",
                            })
                          }
                        />
                      </div>

                      {form.shipping_type === "flat_rate" && (
                        <div className='form-group row'>
                          <label className='col-md-12 col-from-label'>
                            Shipping Cost
                          </label>
                          <div className='col-md-12'>
                            <input
                              type='text'
                              lang='en'
                              min='0'
                              value={form.flat_shipping_cost}
                              step='0.01'
                              placeholder='Shipping Cost'
                              name='flat_shipping_cost'
                              className='form-control'
                              required
                              onChange={handleChange}
                              onWheel={handleNumberInputWheel}
                            />
                          </div>
                        </div>
                      )}

                      <div className='form-group row'>
                        <SwitchToggle
                          label='Is Product Quantity Multiply'
                          name='is_quantity_multiplied'
                          value={form.is_quantity_multiplied === 1}
                          onChange={(checked) =>
                            setForm({
                              ...form,
                              is_quantity_multiplied: checked ? 1 : 0,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className='card'>
                    <div className='card-header'>
                      <h5 className='mb-0 h6 text-primary fw-bold'>Refund</h5>
                    </div>
                    <div className='card-body'>
                      <SwitchToggle
                        label='Refundable'
                        name='refundable'
                        value={form.refundable === 1}
                        onChange={(checked) =>
                          setForm({
                            ...form,
                            refundable: checked ? 1 : 0,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className='card'>
                    <div className='card-header'>
                      <h5 className='mb-0 h6 text-primary fw-bold'>Warranty</h5>
                    </div>
                    <div className='card-body'>
                      <SwitchToggle
                        label='Status'
                        name='warranty'
                        value={form.warranty === 1}
                        onChange={(checked) =>
                          setForm({
                            ...form,
                            warranty: checked ? 1 : 0,
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </>
      )}
    </>
  );
}